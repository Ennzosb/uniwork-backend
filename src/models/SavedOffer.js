const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const SavedOffer = sequelize.define('SavedOffer', {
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
}, {
  tableName: 'saved_offers',
  timestamps: true,
  indexes: [
    {
      unique: true,
      fields: ['studentId', 'jobOfferId'],
    },
  ],
});

module.exports = SavedOffer;