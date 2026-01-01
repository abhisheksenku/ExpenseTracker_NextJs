const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    await mongoose.connect(`${process.env.MONGO_URI}${process.env.DB_NAME}`);
    console.log("MongoDB connected");
    //  await mongoose.connection.dropDatabase();   // IMPORTANT LINE
    // console.log("Database dropped successfully");
    // process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

module.exports = connectDB;
