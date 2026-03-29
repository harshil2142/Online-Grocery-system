const express = require("express");
const router = express.Router();
const multer = require("multer");

const {
 getBlogs,
 getBlog,
 createBlog,
 updateBlog,
 deleteBlog
} = require("../controllers/blogController");

// Storage
const storage = multer.diskStorage({
 destination: (req, file, cb) => {
  cb(null, "uploads/");
 },
 filename: (req, file, cb) => {
  const uniqueName = Date.now() + "-" + file.originalname;
  cb(null, uniqueName);
 }
});

const upload = multer({ storage });

router.get("/", getBlogs);
router.get("/:id", getBlog);

// Upload image
router.post("/", upload.single("coverImage"), createBlog);
router.put("/:id", upload.single("coverImage"), updateBlog);

router.delete("/:id", deleteBlog);

module.exports = router;