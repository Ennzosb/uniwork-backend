const sequelize = require('../config/database');
const User = require('./User');
const StudentProfile = require('./StudentProfile');
const CompanyProfile = require('./CompanyProfile');
const JobOffer = require('./JobOffer');
const Application = require('./Application');
const SavedOffer = require('./SavedOffer');
const Notification = require('./Notification');
const Report = require('./Report');

// User associations
User.hasOne(StudentProfile, { foreignKey: 'userId', as: 'studentProfile', onDelete: 'CASCADE' });
User.hasOne(CompanyProfile, { foreignKey: 'userId', as: 'companyProfile', onDelete: 'CASCADE' });
User.hasMany(Notification, { foreignKey: 'userId', as: 'notifications', onDelete: 'CASCADE' });
User.hasMany(Report, { foreignKey: 'reportedBy', as: 'reports', onDelete: 'CASCADE' });

StudentProfile.belongsTo(User, { foreignKey: 'userId', as: 'user' });
StudentProfile.hasMany(Application, { foreignKey: 'studentId', as: 'applications', onDelete: 'CASCADE' });
StudentProfile.hasMany(SavedOffer, { foreignKey: 'studentId', as: 'savedOffers', onDelete: 'CASCADE' });

CompanyProfile.belongsTo(User, { foreignKey: 'userId', as: 'user' });
CompanyProfile.hasMany(JobOffer, { foreignKey: 'companyId', as: 'jobOffers', onDelete: 'CASCADE' });

JobOffer.belongsTo(CompanyProfile, { foreignKey: 'companyId', as: 'company' });
JobOffer.hasMany(Application, { foreignKey: 'jobOfferId', as: 'applications', onDelete: 'CASCADE' });
JobOffer.hasMany(SavedOffer, { foreignKey: 'jobOfferId', as: 'savedOffers', onDelete: 'CASCADE' });

Application.belongsTo(StudentProfile, { foreignKey: 'studentId', as: 'student' });
Application.belongsTo(JobOffer, { foreignKey: 'jobOfferId', as: 'jobOffer' });

SavedOffer.belongsTo(StudentProfile, { foreignKey: 'studentId', as: 'student' });
SavedOffer.belongsTo(JobOffer, { foreignKey: 'jobOfferId', as: 'jobOffer' });

Notification.belongsTo(User, { foreignKey: 'userId', as: 'user' });
Report.belongsTo(User, { foreignKey: 'reportedBy', as: 'reporter' });
Report.belongsTo(JobOffer, { foreignKey: 'targetId', as: 'offer', constraints: false });

module.exports = {
  sequelize,
  User,
  StudentProfile,
  CompanyProfile,
  JobOffer,
  Application,
  SavedOffer,
  Notification,
  Report,
};