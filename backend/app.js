const express = require("express");
const app = express();

// Importing Routes
const auth = require("./routes/authRoutes.js");

app.use(express.json());
app.use('/auth', auth);

app.get("/health-check" , (req, res) => {
    res.status(200).send("Health is great!!");
})

app.listen(4020, () => {
    console.log("Server started on port 4020")
})
