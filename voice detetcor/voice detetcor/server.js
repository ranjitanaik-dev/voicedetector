import express from 'express';
import session from 'express-session';
import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { OIDCStrategy } from 'passport-azure-ad';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
    origin: process.env.CLIENT_URL || `http://localhost:${PORT}`,
    credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session configuration
app.use(session({
    secret: process.env.SESSION_SECRET || 'voiceguard-secret-key-change-in-production',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false, // Set to true if using HTTPS
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
}));

// Initialize Passport
app.use(passport.initialize());
app.use(passport.session());

// Passport serialization
passport.serializeUser((user, done) => {
    done(null, user);
});

passport.deserializeUser((user, done) => {
    done(null, user);
});

// Google OAuth Strategy
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    passport.use(new GoogleStrategy({
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: `http://localhost:${PORT}/auth/google/callback`
    },
        (accessToken, refreshToken, profile, done) => {
            // Create user object from Google profile
            const user = {
                id: profile.id,
                provider: 'google',
                email: profile.emails[0].value,
                firstName: profile.name.givenName,
                lastName: profile.name.familyName,
                displayName: profile.displayName,
                photo: profile.photos[0]?.value
            };
            return done(null, user);
        }));
}

// Microsoft OAuth Strategy
if (process.env.MICROSOFT_CLIENT_ID && process.env.MICROSOFT_CLIENT_SECRET) {
    passport.use(new OIDCStrategy({
        identityMetadata: 'https://login.microsoftonline.com/common/v2.0/.well-known/openid-configuration',
        clientID: process.env.MICROSOFT_CLIENT_ID,
        clientSecret: process.env.MICROSOFT_CLIENT_SECRET,
        responseType: 'code id_token',
        responseMode: 'form_post',
        redirectUrl: `http://localhost:${PORT}/auth/microsoft/callback`,
        allowHttpForRedirectUrl: true, // Set to false in production with HTTPS
        scope: ['profile', 'openid', 'email'],
        passReqToCallback: false,
        validateIssuer: false, // Set to true in production
        loggingLevel: 'info'
    },
        (iss, sub, profile, accessToken, refreshToken, done) => {
            // Create user object from Microsoft profile
            const user = {
                id: profile.oid || profile.sub,
                provider: 'microsoft',
                email: profile.upn || profile._json.email || profile.oid + '@microsoft.com',
                firstName: profile.name ? profile.name.split(' ')[0] : 'Microsoft User',
                lastName: profile.name ? profile.name.split(' ').slice(1).join(' ') : '',
                displayName: profile.displayName || profile.name,
                photo: null
            };
            return done(null, user);
        }));
}

// Authentication Routes

// Google OAuth
app.get('/auth/google',
    passport.authenticate('google', { scope: ['profile', 'email'] })
);

app.get('/auth/google/callback',
    passport.authenticate('google', { failureRedirect: '/home/auth.html?error=google_auth_failed' }),
    (req, res) => {
        // Successful authentication
        res.redirect('/home/index.html?login=success');
    }
);

// Microsoft OAuth
app.post('/auth/microsoft/callback',
    passport.authenticate('azuread-openidconnect', { failureRedirect: '/home/auth.html?error=microsoft_auth_failed' }),
    (req, res) => {
        // Successful authentication
        res.redirect('/home/index.html?login=success');
    }
);

app.get('/auth/microsoft',
    passport.authenticate('azuread-openidconnect', { prompt: 'select_account' })
);

// Get current user
app.get('/auth/user', (req, res) => {
    if (req.isAuthenticated()) {
        res.json({
            authenticated: true,
            user: req.user
        });
    } else {
        res.json({
            authenticated: false,
            user: null
        });
    }
});

// Logout
app.get('/auth/logout', (req, res) => {
    req.logout((err) => {
        if (err) {
            return res.status(500).json({ error: 'Logout failed' });
        }
        res.json({ success: true, message: 'Logged out successfully' });
    });
});

// Serve static files
app.use(express.static(__dirname));

// Serve home directory
app.use('/home', express.static(path.join(__dirname, 'home')));

// Serve app directory
app.use('/app', express.static(path.join(__dirname, 'app')));

// Root redirect
app.get('/', (req, res) => {
    res.redirect('/home/index.html');
});

// Health check
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        googleConfigured: !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
        facebookConfigured: !!(process.env.MICROSOFT_CLIENT_ID && process.env.MICROSOFT_CLIENT_SECRET)
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`\n🚀 VoiceGuard AI Server running on http://localhost:${PORT}`);
    console.log(`\n📋 OAuth Configuration Status:`);
    console.log(`   Google OAuth: ${process.env.GOOGLE_CLIENT_ID ? '✅ Configured' : '❌ Not configured'}`);
    console.log(`   Microsoft OAuth: ${process.env.MICROSOFT_CLIENT_ID ? '✅ Configured' : '❌ Not configured'}`);

    if (!process.env.GOOGLE_CLIENT_ID || !process.env.MICROSOFT_CLIENT_ID) {
        console.log(`\n⚠️  Please configure OAuth credentials in .env file`);
        console.log(`   See OAUTH_SETUP.md for instructions\n`);
    } else {
        console.log(`\n✨ All OAuth providers configured!\n`);
    }
});
