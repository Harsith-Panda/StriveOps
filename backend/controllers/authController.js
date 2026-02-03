require("dotenv").config()
const {OAuth2Client} = require("google-auth-library");
const {PrismaClient} = require('@prisma/client');
const jwt = require("jsonwebtoken");

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
const prisma = new PrismaClient();

const verifyGoogleToken = async (token) => {
    const ticket = await client.verifyIdToken({
        idToken: token,
        audience: process.env.GOOGLE_CLIENT_ID
    });

    return ticket.getPayload();
}

const googleAuth = async (req, res) => {
    const {token} = req.body;
    
    const payload = await verifyGoogleToken(token);

    const {sub, email, name, picture} = payload;

    let user = await prisma.users.findUnique({where: {email: email}})
    
    if (!user) {
        user = await prisma.users.create({
            data: {
                email: email,
                name,
                googleId: sub,
                avatarUrl: picture
            }
        })
    }

    const sess_token = jwt.sign({userId: user.id}, process.env.JWT_SECRET, {expiresIn: '5m'})

    res.json({token: sess_token, user})
}

module.exports = {googleAuth};
