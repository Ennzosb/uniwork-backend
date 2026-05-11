const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const JobOffer = sequelize.define('JobOffer', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  companyId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'company_profiles',
      key: 'id',
    },
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  city: {
    type: DataTypes.STRING,
  },
  modality: {
    type: DataTypes.ENUM('presential', 'remote', 'hybrid'),
    allowNull: false,
  },
  schedule: {
    type: DataTypes.ENUM('full-time', 'part-time'),
    allowNull: false,
  },
  salary: {
    type: DataTypes.STRING,
  },
  category: {
    type: DataTypes.ENUM('flexible', 'internship'),
    allowNull: false,
  },
  tags: {
    type: DataTypes.ARRAY(DataTypes.STRING),
    defaultValue: [],
  },
  acceptsNoExperience: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  acceptsStudents: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
  isFeatured: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  expiresAt: {
    type: DataTypes.DATE,
  },
}, {
  tableName: 'job_offers',
  timestamps: true,
});

module.exports = JobOffer;