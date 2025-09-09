const mongoose = require("mongoose");

mongoose.connect("mongodb://127.0.0.1:27017/mongooseDemo")
  .then(() => console.log("✅ MongoDB Connected"))
  .catch(err => console.log("❌ Connection Error:", err));

const productSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, "⚠️ Title is required!"], 
    minlength: [3, "⚠️ Title must be at least 3 characters"],
    maxlength: [50, "⚠️ Title must not exceed 50 characters"]
  },
  price: {
    type: Number,
    required: [true, "⚠️ Price is required!"],
    min: [1, "⚠️ Price must be at least 1"],
    max: [5000, "⚠️ Price cannot exceed 5000"]
  },
  inStock: {
    type: Boolean,
    default: true
  }
});

const Product = mongoose.model("Product", productSchema);

async function main() {
  try {
    // 🗑️ Clear old products
    await Product.deleteMany({});
    console.log("🗑️ All previous products deleted");

    // 1️⃣ Insert Valid Products
    const insertedProducts = await Product.insertMany([
      { title: "Laptop", price: 1200, inStock: true },
      { title: "Smartphone", price: 800, inStock: true },
      { title: "Headphones", price: 150, inStock: false },
      { title: "Keyboard", price: 70, inStock: true },
      { title: "Mouse", price: 40, inStock: true }
    ]);
    console.log("✅ Inserted Products:", insertedProducts);

    // 2️⃣ Update Product (with validation)
    try {
      const updatedProduct = await Product.findOneAndUpdate(
        { title: "Laptop" },
        { price: -10 }, // ❌ Invalid price
        { new: true, runValidators: true }
      );
      console.log("✏️ Updated Product:", updatedProduct);
    } catch (err) {
      if (err.name === "ValidationError") {
        for (let field in err.errors) {
          console.error("⚠️ Validation Error (Update):", err.errors[field].message);
        }
      } else {
        console.error("❌ Update Error:", err.message);
      }
    }

    // 3️⃣ Insert Invalid Products
    try {
      await Product.insertMany([
        { title: "", price: 100 },                  // ❌ title empty
        { title: "TV", price: -50 },                // ❌ price too low
        { title: "A", price: 200 },                 // ❌ title too short
        { title: "Super Expensive Car", price: 10000 } // ❌ price too high
      ]);
    } catch (err) {
      if (err.name === "ValidationError") {
        for (let field in err.errors) {
          console.error("⚠️ Validation Error (Insert):", err.errors[field].message);
        }
      } else {
        console.error("❌ Insert Error:", err.message);
      }
    }

  } finally {
    mongoose.connection.close(); // ✅ close only once, at the end
  }
}

main();
