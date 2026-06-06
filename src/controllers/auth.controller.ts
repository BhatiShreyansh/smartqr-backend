import { Response } from 'express';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.model';
import { Shop } from '../models/Shop.model';
import { ApiResponse } from '../utils/apiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { generateTokenPair } from '../utils/generateToken';
import { AuthRequest } from '../middlewares/auth.middleware';
import { APP_CONSTANTS } from '../config/constants';
import admin from '../config/firebase';

// @route   POST /api/auth/register
// @desc    Register shop + owner
// @access  Public
export const register = asyncHandler(async (req, res: Response) => {
  const {
    ownerName,
    phone,
    password,
    shopName,
    shopAddress,
    shopPhone,
    businessType,
  } = req.body;

  // Check if phone already registered
  const existingUser = await User.findOne({ phone });
  if (existingUser) {
    res.status(409).json(ApiResponse.error('Phone number already registered. Please login.', 409));
    return;
  }

  // Create shop first (we'll update ownerId after creating user)
  const shop = await Shop.create({
    name: shopName,
    address: shopAddress,
    phone: shopPhone,
    ownerId: new (require('mongoose').Types.ObjectId)(), // temp
    businessType,
  });

  // Create owner user
  const user = await User.create({
    name: ownerName,
    phone,
    password,
    role: APP_CONSTANTS.ROLES.OWNER,
    shopId: shop._id,
  });

  // Update shop with real ownerId
  shop.ownerId = user._id;
  await shop.save();

  const { accessToken, refreshToken } = generateTokenPair({
    _id: user._id.toString(),
    shopId: shop._id.toString(),
    role: user.role as typeof APP_CONSTANTS.ROLES.OWNER,
  });

  // Save refresh token
  user.refreshToken = refreshToken;
  await user.save();

  res.status(201).json(
    ApiResponse.success('Shop registered successfully! Welcome to SmartQR 🎉', {
      user: {
        _id: user._id,
        name: user.name,
        phone: user.phone,
        role: user.role,
      },
      shop: {
        _id: shop._id,
        name: shop.name,
        address: shop.address,
        plan: shop.plan,
        upiId: shop.upiId,
      },
      accessToken,
      refreshToken,
    })
  );
});

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
export const login = asyncHandler(async (req, res: Response) => {
  const { phone, password } = req.body;

  const user = await User.findOne({ phone }).select('+password +refreshToken');
  if (!user) {
    res.status(401).json(ApiResponse.error('Invalid phone or password', 401));
    return;
  }

  if (!user.isActive) {
    res.status(403).json(ApiResponse.error('Account deactivated. Contact shop owner.', 403));
    return;
  }

  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    res.status(401).json(ApiResponse.error('Invalid phone or password', 401));
    return;
  }

  const shop = await Shop.findById(user.shopId);
  if (!shop || !shop.isActive) {
    res.status(403).json(ApiResponse.error('Shop is inactive. Contact support.', 403));
    return;
  }

  const { accessToken, refreshToken } = generateTokenPair({
    _id: user._id.toString(),
    shopId: user.shopId.toString(),
    role: user.role as (typeof APP_CONSTANTS.ROLES)[keyof typeof APP_CONSTANTS.ROLES],
  });

  user.refreshToken = refreshToken;
  user.lastLogin = new Date();
  await user.save();

  res.json(
    ApiResponse.success('Login successful', {
      user: {
        _id: user._id,
        name: user.name,
        phone: user.phone,
        role: user.role,
        shopId: user.shopId,
      },
      shop: {
        _id: shop._id,
        name: shop.name,
        address: shop.address,
        plan: shop.plan,
        planExpiry: shop.planExpiry,
        currency: shop.currency,
        taxRate: shop.taxRate,
        invoicePrefix: shop.invoicePrefix,
        logo: shop.logo,
        gstNumber: shop.gstNumber,
        upiId: shop.upiId,
      },
      accessToken,
      refreshToken,
    })
  );
});

// @route   POST /api/auth/refresh
// @desc    Refresh access token
// @access  Public (with refresh token)
export const refreshToken = asyncHandler(async (req, res: Response) => {
  const { refreshToken: token } = req.body;

  try {
    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET!) as {
      _id: string;
      shopId: string;
      role: (typeof APP_CONSTANTS.ROLES)[keyof typeof APP_CONSTANTS.ROLES];
    };

    const user = await User.findById(decoded._id).select('+refreshToken');
    if (!user || user.refreshToken !== token) {
      res.status(401).json(ApiResponse.error('Invalid refresh token', 401));
      return;
    }

    const { accessToken, refreshToken: newRefreshToken } = generateTokenPair({
      _id: user._id.toString(),
      shopId: user.shopId.toString(),
      role: user.role as (typeof APP_CONSTANTS.ROLES)[keyof typeof APP_CONSTANTS.ROLES],
    });

    user.refreshToken = newRefreshToken;
    await user.save();

    res.json(
      ApiResponse.success('Token refreshed', { accessToken, refreshToken: newRefreshToken })
    );
  } catch {
    res.status(401).json(ApiResponse.error('Invalid or expired refresh token', 401));
  }
});

// @route   POST /api/auth/logout
// @desc    Logout user
// @access  Private
export const logout = asyncHandler(async (req: AuthRequest, res: Response) => {
  const user = await User.findById(req.user?._id);
  if (user) {
    user.refreshToken = undefined;
    await user.save();
  }
  res.json(ApiResponse.success('Logged out successfully'));
});

// @route   GET /api/auth/me
// @desc    Get current user
// @access  Private
export const getMe = asyncHandler(async (req: AuthRequest, res: Response) => {
  const user = await User.findById(req.user?._id);
  const shop = await Shop.findById(req.user?.shopId);

  res.json(ApiResponse.success('Profile fetched', { user, shop }));
});

// @route   PUT /api/auth/change-password
// @desc    Change password
// @access  Private
export const changePassword = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user?._id).select('+password');
  if (!user) {
    res.status(404).json(ApiResponse.error('User not found', 404));
    return;
  }

  const isValid = await user.comparePassword(currentPassword);
  if (!isValid) {
    res.status(400).json(ApiResponse.error('Current password is incorrect', 400));
    return;
  }

  user.password = newPassword;
  await user.save();

  res.json(ApiResponse.success('Password changed successfully'));
});

// @route   POST /api/auth/forgot-password
// @desc    Send OTP for password reset (Simulated)
// @access  Public
export const forgotPassword = asyncHandler(async (req: Response | any, res: Response) => {
  const { phone } = req.body;

  const user = await User.findOne({ phone });
  if (!user) {
    res.status(404).json(ApiResponse.error('User with this phone number not found', 404));
    return;
  }

  // TODO: Implement actual SMS integration (e.g., Twilio, MSG91) here in the future
  // const otp = Math.floor(100000 + Math.random() * 900000).toString();
  // await sendSms(phone, `Your OTP is ${otp}`);

  // For development/simulation, we assume '123456' is always the correct OTP
  console.log(`[SIMULATED SMS] OTP for password reset sent to ${phone}: 123456`);

  res.json(ApiResponse.success('OTP sent successfully to your registered mobile number', { simulatedOtp: '123456' }));
});

// @route   POST /api/auth/reset-password
// @desc    Verify OTP and reset password
// @access  Public
export const resetPassword = asyncHandler(async (req: Response | any, res: Response) => {
  const { phone, otp, newPassword } = req.body;

  const user = await User.findOne({ phone }).select('+password');
  if (!user) {
    res.status(404).json(ApiResponse.error('User not found', 404));
    return;
  }

  // Simulated OTP verification
  if (otp !== '123456') {
    res.status(400).json(ApiResponse.error('Invalid OTP. Please try again.', 400));
    return;
  }

  user.password = newPassword;
  await user.save();

  res.json(ApiResponse.success('Password has been reset successfully. You can now login.'));
});

// @route   PUT /api/auth/update-profile
// @desc    Update user profile (Owner Name)
// @access  Private
export const updateProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { name } = req.body;

  const user = await User.findById(req.user?._id);
  if (!user) {
    res.status(404).json(ApiResponse.error('User not found', 404));
    return;
  }

  user.name = name;
  await user.save();

  res.json(ApiResponse.success('Profile updated successfully', user));
});

// @route   PUT /api/auth/update-shop
// @desc    Update shop details (Shop Name, UPI ID)
// @access  Private
export const updateShopDetails = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { name, upiId } = req.body;

  const shop = await Shop.findById(req.user?.shopId);
  if (!shop) {
    res.status(404).json(ApiResponse.error('Shop not found', 404));
    return;
  }

  if (name !== undefined) shop.name = name;
  if (upiId !== undefined) shop.upiId = upiId;
  await shop.save();

  res.json(ApiResponse.success('Shop details updated successfully', shop));
});

// @route   POST /api/auth/google-login
// @desc    Login or initiate registration with Google Firebase Token
// @access  Public
export const googleLogin = asyncHandler(async (req: Response | any, res: Response) => {
  const { idToken } = req.body;

  if (!idToken) {
    res.status(400).json(ApiResponse.error('Firebase ID Token is required', 400));
    return;
  }

  let decodedToken;
  try {
    decodedToken = await admin.auth().verifyIdToken(idToken);
  } catch (error) {
    console.error('Firebase token verification error:', error);
    res.status(401).json(ApiResponse.error('Invalid or expired Google token', 401));
    return;
  }

  const { uid, email, name } = decodedToken;

  // Check if user exists by Firebase UID or Email
  let user = await User.findOne({ $or: [{ firebaseUid: uid }, { email }] });

  if (user) {
    // User exists, log them in
    if (!user.firebaseUid) {
      // Link the existing account to this Firebase UID
      user.firebaseUid = uid;
      await user.save();
    }

    const shop = await Shop.findById(user.shopId);
    
    const { accessToken, refreshToken } = generateTokenPair({
      _id: user._id.toString(),
      shopId: user.shopId.toString(),
      role: user.role as any,
    });

    user.refreshToken = refreshToken;
    user.lastLogin = new Date();
    await user.save();

    res.json(
      ApiResponse.success('Google Login successful', {
        user,
        shop,
        accessToken,
        refreshToken,
        requireDetails: false, // Flag to tell frontend we don't need more details
      })
    );
  } else {
    // User does NOT exist. We need their Phone and Shop Name to complete registration!
    // We return a special response.
    res.status(206).json(
      ApiResponse.success('Please complete your profile', {
        requireDetails: true,
        tempData: { uid, email, name }
      })
    );
  }
});

// @route   POST /api/auth/google-complete-registration
// @desc    Complete registration for a new Google user
// @access  Public
export const completeGoogleRegistration = asyncHandler(async (req: Response | any, res: Response) => {
  const { uid, email, name, phone, shopName, shopAddress, businessType } = req.body;

  // Verify Phone doesn't exist
  const existingPhone = await User.findOne({ phone });
  if (existingPhone) {
    res.status(409).json(ApiResponse.error('Phone number already registered. Please login with phone.', 409));
    return;
  }

  // Create shop first
  const shop = await Shop.create({
    name: shopName,
    address: shopAddress,
    phone: phone, // using owner phone for shop default
    ownerId: new (require('mongoose').Types.ObjectId)(), 
    businessType,
  });

  // Generate a random secure password for Google users
  const randomPassword = Math.random().toString(36).slice(-10) + 'A1!';

  // Create owner user
  const user = await User.create({
    name,
    email,
    phone,
    password: randomPassword,
    role: APP_CONSTANTS.ROLES.OWNER,
    shopId: shop._id,
    firebaseUid: uid,
  });

  // Update shop with real ownerId
  shop.ownerId = user._id;
  await shop.save();

  const { accessToken, refreshToken } = generateTokenPair({
    _id: user._id.toString(),
    shopId: shop._id.toString(),
    role: user.role as any,
  });

  user.refreshToken = refreshToken;
  await user.save();

  res.status(201).json(
    ApiResponse.success('Shop registered successfully with Google!', {
      user,
      shop,
      accessToken,
      refreshToken,
    })
  );
});
