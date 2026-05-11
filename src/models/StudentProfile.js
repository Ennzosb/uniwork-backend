const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const StudentProfile = sequelize.define('StudentProfile', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    unique: true,
    references: {
      model: 'users',
      key: 'id',
    },
  },
  firstName: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  lastName: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  bio: {
    type: DataTypes.TEXT,
  },
  institution: {
    type: DataTypes.STRING,
  },
  career: {
    type: DataTypes.STRING,
  },
  studyYear: {
    type: DataTypes.INTEGER,
  },
  city: {
    type: DataTypes.STRING,
  },
  availability: {
    type: DataTypes.ENUM('morning', 'afternoon', 'night', 'full-time', 'part-time'),
  },
  cvFileName: {
    type: DataTypes.STRING,
  },
  cvPath: {
    type: DataTypes.STRING,
  },
  avatarPath: {
    type: DataTypes.STRING,
  },
}, {
  tableName: 'student_profiles',
  timestamps: true,
});

module.exports = StudentProfile;