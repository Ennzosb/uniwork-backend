const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const CompanyProfile = sequelize.define('CompanyProfile', {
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
  companyName: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
  },
  industry: {
    type: DataTypes.STRING,
  },
  city: {
    type: DataTypes.STRING,
  },
  website: {
    type: DataTypes.STRING,
  },
  contactEmail: {
    type: DataTypes.STRING,
    validate: {
      isEmail: true,
    },
  },
  logoPath: {
    type: DataTypes.STRING,
  },
  isVerified: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
}, {
  tableName: 'company_profiles',
  timestamps: true,
});

module.exports = CompanyProfile;