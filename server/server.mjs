import session from 'express-session';
import express from 'express';
import db from "./db.js";
import argon2 from 'argon2';
import { fileURLToPath } from 'url';

// load server/.env so plain `node server.mjs` works
process.loadEnvFile(fileURLToPath(new URL('./.env', import.meta.url)));

const app = express();
app.use(express.json());
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
  },
}));

function requireAuth(req, res, next){
    const user = req.session.userId //set up through login
    if(!user){
        return res.status(401).json({error: "User is not logged in"});
    }
    const query = db.prepare("SELECT id, email, user_type FROM users WHERE id = ?").get(user);
    if(!query){
        return res.status(401).json({error: "User not found"});
    }
    req.user = query;
    next();
}

app.post("/api/signup", async (req, res) => {
    const {email, password} = req.body ?? {};

    //here type check and ensure password lengths
    if(typeof email !== 'string' || typeof password !== 'string' || !email.includes('@') || password.length < 8){
        return res.status(400).json({error: "Valid email and password (8+ chars) required"});
    }

    //add into the database the hashed passweord using argon2 an
    try {
        const hash = await argon2.hash(password);
        const result = db.prepare("INSERT INTO users (email, password_hash, user_type) VALUES (?, ?, 'employee')").run(email, hash);
        req.session.userId = result.lastInsertRowid;
        res.status(201).json({id: result.lastInsertRowid, email});
    } catch (err) {
        if(err.code === 'SQLITE_CONSTRAINT_UNIQUE'){
            return res.status(409).json({error: "Email already in use"});
        }
        res.status(500).json({error: "Server error"});
    }

 
})

app.post("/api/login", async (req, res) => {
    const {email, password} = req.body ?? {};

    //here type check and ensure password lengths
    if(typeof email !== 'string' || typeof password !== 'string' || !email.includes('@') || password.length < 8){
        return res.status(400).json({error: "Valid email and password (8+ chars) required"});
    }

    try {
        const user = db.prepare("SELECT id, email, password_hash FROM users WHERE email = ?").get(email);
        if(!user){
            return res.status(404).json({error: "Invalid email or password"});
        }
        // argon2 hashes are one-way: verify compares the plain password against the stored hash
        const valid = await argon2.verify(user.password_hash, password);
        if(!valid){
            return res.status(404).json({error: "Invalid email or password"});
        }
        req.session.userId = user.id;
        res.json({id: user.id, email: user.email});
    } catch (err) {
        res.status(500).json({error: "Server error"});
    }
})

app.post("/api/logout", (req, res) => {
    req.session.destroy(() => {
        res.clearCookie('connect.sid');
        res.status(204).end();
    });
})

app.get('/api/me', requireAuth, (req, res) => {
    const user = req.user;
    res.status(200).json(user);
})

//gets personal 
app.get("/api/links", requireAuth, (req, res) => {
    try{
        const links = db.prepare('SELECT * FROM urls WHERE user_id = ?').all(req.user.id);
        res.status(200).json(links);
    }
    catch(error){
        res.status(500).json({error: "Server error"});
    }
})

//gets all links (admin only)
app.get("/api/links/all", requireAuth, (req, res) => {
    try{
        const links = db.prepare(`
            SELECT urls.*, users.email AS owner_email
            FROM urls JOIN users ON users.id = urls.user_id
        `).all();
        res.status(200).json(links);
    }
    catch(error){
        res.status(500).json({error: "Server error"});
    }
})

app.post("/api/createlink", requireAuth, (req, res) => {
    const {url, short} = req.body ?? {};
    //check valid url
    if(typeof url !== 'string'){
        return res.status(400).json({error: "A valid URL is required"});
    }
    try{
        const parsed = new URL(url);
        if(parsed.protocol !== 'http:' && parsed.protocol !== 'https:'){
            return res.status(400).json({error: "URL must start with http:// or https://"});
        }
    }
    catch{
        return res.status(400).json({error: "A valid URL is required"});
    }

    //check valid adn unused short
    if(typeof short !== 'string' || !/^[A-Za-z0-9_-]{3,32}$/.test(short)){
        return res.status(400).json({error: "Short key must be 3-32 letters, numbers, - or _"});
    }
    if(['api', 'login', 'signup', 'home', 'create'].includes(short.toLowerCase())){
        return res.status(400).json({error: "That short key is reserved"});
    }

    try{
        const taken = db.prepare('SELECT id FROM urls WHERE short_key = ?').get(short);
        if(taken){
            return res.status(409).json({error: "Short key is already in use"});
        }

        const short_url = `${process.env.BASE_URL ?? 'http://localhost:3000'}/api/go/${short}`;
        db.prepare('INSERT INTO urls (user_id, original_url, short_key, short_url) VALUES (?, ?, ?, ?)')
            .run(req.user.id, url, short, short_url);
        res.status(201).json({short_url});
    }
    catch(err){
        if(err.code === 'SQLITE_CONSTRAINT_UNIQUE'){
            return res.status(409).json({error: "Short key is already in use"});
        }
        res.status(500).json({error: "Server error"});
    }
})

//only the owner of a link can delete it
app.delete("/api/links/:id", requireAuth, (req, res) => {
    const id = Number(req.params.id);
    if(!Number.isInteger(id)){
        return res.status(400).json({error: "Invalid link id"});
    }
    try{
        const link = db.prepare("SELECT user_id FROM urls WHERE id = ?").get(id);
        if(!link){
            return res.status(404).json({error: "Link not found"});
        }
        if(link.user_id !== req.user.id){
            return res.status(403).json({error: "You can only delete your own links"});
        }
        db.prepare("DELETE FROM urls WHERE id = ?").run(id);
        res.status(204).end();
    }
    catch(err){
        res.status(500).json({error: "Server error"});
    }
})

app.get("/api/go/:short", (req, res) => {
    const {short} = req.params;
    try{
        const link = db.prepare("SELECT id, original_url FROM urls WHERE short_key = ?").get(short);
        if (!link) {
            return res.status(404).json({error: "Short link not found"});
        }
        db.prepare("UPDATE urls SET visits = visits + 1, last_visit = datetime('now') WHERE id = ?").run(link.id);
        res.redirect(302, link.original_url);
    }
    catch(err){
        res.status(500).json({error: "Server error"});
    }
})


app.listen(3000, () => console.log("Server running on http://localhost:3000"));