const Blog = require("../models/Blog");

// Get all blogs
exports.getBlogs = async (req,res) => {

 try {

  const blogs = await Blog.find({ published:true })
  .sort({createdAt:-1});

  res.json({
   success:true,
   data:blogs
  });

 } catch(err){
  res.status(500).json({message:err.message});
 }

};


// Get single blog
exports.getBlog = async (req,res) => {

 try{

  const blog = await Blog.findById(req.params.id);

  if(!blog){
   return res.status(404).json({message:"Blog not found"});
  }

  res.json({
   success:true,
   data:blog
  });

 }catch(err){
  res.status(500).json({message:err.message});
 }

};


// Create blog (Admin)
const slugify = require("slugify");

exports.createBlog = async (req,res) => {

 try{

  console.log("BODY:", req.body);
  console.log("FILE:", req.file);

  const slug = slugify(req.body.title, { lower: true });

  const blog = await Blog.create({
   title: req.body.title,
   content: req.body.content,
   slug: slug,
   coverImage: req.file ? `/uploads/${req.file.filename}` : ""
  });

  res.json({
   success:true,
   data:blog
  });

 }catch(err){
  res.status(500).json({message:err.message});
 }

};


// Update blog
exports.updateBlog = async (req,res) => {

 try{

  const updateData = {
   title: req.body.title,
   content: req.body.content
  };

  if(req.file){
   updateData.coverImage = `/uploads/${req.file.filename}`;
  }

  const blog = await Blog.findByIdAndUpdate(
   req.params.id,
   updateData,
   {new:true}
  );

  res.json({
   success:true,
   data:blog
  });

 }catch(err){
  res.status(500).json({message:err.message});
 }

};


// Delete blog
exports.deleteBlog = async (req,res) => {

 try{

  await Blog.findByIdAndDelete(req.params.id);

  res.json({
   success:true,
   message:"Blog deleted"
  });

 }catch(err){
  res.status(500).json({message:err.message});
 }

};