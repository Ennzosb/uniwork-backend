const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Application = sequelize.define('Application', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  studentId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'student_profiles',
      key: 'id',
    },
  },
  jobOfferId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'job_offers',
      key: 'id',
    },
  },
  status: {
    type: DataTypes.ENUM('sent', 'reviewing', 'interview', 'rejected', 'accepted', 'closed'),
    defaultValue: 'sent',
  },
  coverLetter: {
    type: DataTypes.TEXT,
  },
}, {
  tableName: 'applications',
  timestamps: true,
  indexes: [
    {
      unique: true,
      fields: ['studentId', 'jobOfferId'],
    },
  ],
});

module.exports = Application;