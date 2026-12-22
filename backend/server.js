require('dotenv').config();
const express = require('express'); 
const mongoose = require('mongoose'); 
const cors = require('cors');
const jwt = require('jsonwebtoken');


const bcrypt = require('bcryptjs');
const app = express(); 
app.use(cors()); 
app.use(express.json());
mongoose.connect(process.env.MONGO_URI)
.then(() => console.log('Connected to MongoDB Atlas'));
const User = mongoose.model('User', new mongoose.Schema({ 
email: { type: String, required: true, unique: true }, 
password: { type: String, required: true }
}));
// REGISTER - password hashed before storing 
app.post('/api/auth/register', async (req, res) => {
const hash = await bcrypt.hash(req.body.password, 10); 
const user = await User.create({ email: req.body.email,
password: hash }); 
res.status(201).json({ message: 'Registered', id: user._id });
});
// LOGIN - verify and issue a JWT 
app.post('/api/auth/login', async (req, res) => {
const user = await User.findOne({ email: req.body.email }); 
if (!user || !(await bcrypt.compare(req.body.password,
user.password)))
return res.status(401).json({ error: 'Invalid credentials' });
const token = jwt.sign({ id: user._id }, 
process.env.JWT_SECRET, { expiresIn: '1h' });
res.json({ token });
});
// AUTH MIDDLEWARE - guards protected routes 
const auth = (req, res, next) => {
const token = req.headers.authorization?.split(' ')[1];
if (!token) return res.status(401).json({ error: 'No token' }); 
try {
req.userId = jwt.verify(token, process.env.JWT_SECRET).id; 
next();
} catch { res.status(401).json({ error: 'Invalid token' }); }
};
// PROTECTED route
app.get('/api/profile', auth, async (req, res) => {
const user = await User.findById(req.userId).select('-password'); 
res.json(user);
});
app.listen(process.env.PORT, () => 
console.log('Server on port ' + process.env.PORT));