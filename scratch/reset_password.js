import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';

await mongoose.connect('mongodb://127.0.0.1:27017/project');
const hash = await bcrypt.hash('Test@123', 10);
const result = await mongoose.connection.db.collection('users').updateOne(
  { email: 'neha.recruiter@brightstart.io' },
  { $set: { password: hash } }
);
console.log('Password reset. Updated:', result.modifiedCount);
await mongoose.disconnect();
