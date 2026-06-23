const express = require('express');
const axios = require('axios');
const app = express();

app.use(express.json());
app.use(express.static(__dirname));
// পাসওয়ার্ড চেক করার লক সিস্টেম
// উন্নত লক সিস্টেম (শুধু মেইন পেজ লক করবে, API লক করবে না)
app.use((req, res, next) => {
    // যদি কেউ মূল ড্যাশবোর্ডে ঢুকতে চায় (রুট পাথ /)
    if (req.path === "/") {
        if (req.query.password === "Nirob10") { 
            return next();
        } else {
            return res.status(401).send("ভুল পাসওয়ার্ড! আপনি এই ড্যাশবোর্ড ব্যবহার করতে পারবেন না।");
        }
    }
    // এপিআই বা স্ট্যাটিক ফাইলের জন্য পাসওয়ার্ড লাগবে না, সরাসরি পাস হবে
    next();
});


// আপনার সঠিক Firebase URL
const FIREBASE_DB_URL = "https://earn-game-a6a1b-default-rtdb.asia-southeast1.firebasedatabase.app/"; 

// ১. ডাটাবেজ থেকে সব ইউজারের লিস্ট দেখার এপিআই
app.get('/api/users', async (req, res) => {
    try {
        const response = await axios.get(FIREBASE_DB_URL + "users.json");
        res.json({ success: true, users: response.data || {} });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// ২. ড্যাশবোর্ড থেকে যেকোনো তথ্য (Balance বা Withdraw Status) আপডেট করার শক্তিশালী এপিআই
app.post('/api/update-user', async (req, res) => {
    try {
        const userId = req.body.userId; // এখানে ড্যাশবোর্ড থেকে পাথ পাঠানো হচ্ছে
        const newData = req.body.newData;

        if (!userId) {
            return res.status(400).json({ success: false, error: 'userId/path is required' });
        }

        // ফায়ারবেসের সঠিক পাথে প্যাচ (PATCH) রিকোয়েস্ট পাঠানো হচ্ছে
        await axios.patch(FIREBASE_DB_URL + "users/" + userId + ".json", newData);

        res.json({ success: true, message: 'সফলভাবে ডেটাবেজে আপডেট হয়েছে!' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log("সার্ভার সফলভাবে চলছে পোর্ট: " + PORT);
});
