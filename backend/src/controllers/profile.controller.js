const prisma = require('../prismaClient');

exports.getProfile = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        seekerProfile: true,
        employerProfile: true
      }
    });
    
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) {
    next(err);
  }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { role } = req.user;
    
    // Only update profile-specific fields
    const updateData = { ...req.body };
    // Prevent updating critical user fields here directly
    delete updateData.id;
    delete updateData.userId;
    delete updateData.role;
    delete updateData.email;

    let updatedProfile;
    if (role === 'SEEKER') {
      updatedProfile = await prisma.seekerProfile.update({
        where: { userId },
        data: updateData
      });
    } else {
      updatedProfile = await prisma.employerProfile.update({
        where: { userId },
        data: updateData
      });
    }

    res.json(updatedProfile);
  } catch (err) {
    next(err);
  }
};
