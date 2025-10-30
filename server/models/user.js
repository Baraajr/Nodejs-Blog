const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const Schema = mongoose.Schema;
const UserSchema = new Schema({
  username: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },
  passwordConfirm: {
    type: String,
    required: [true, 'please confirm your password'],
    validate: {
      validator: function (value) {
        return this.password === value;
      }, // only works with create and save
      message: 'passwords do not match',
    },
  },
});

UserSchema.pre('save', async function (next) {
  // we only need to crypt the password if it's been updated
  if (!this.isModified('password')) return next();

  this.password = await bcrypt.hash(this.password, 12);

  this.passwordConfirm = undefined;
  next();
});

module.exports = mongoose.model('User', UserSchema);
