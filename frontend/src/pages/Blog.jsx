import { useEffect, useState } from "react";
import { blogAPI } from "../api/axios";
import { Link } from "react-router-dom";

const Blog = () => {

 const [blogs,setBlogs] = useState([]);

 useEffect(()=>{

  const fetchBlogs = async () => {

   const res = await blogAPI.getBlogs();

   setBlogs(res.data.data);

  };

  fetchBlogs();

 },[]);

 return (

 <div className="container mx-auto py-10">

  <h1 className="text-3xl font-bold mb-8">
   Our Blog
  </h1>

  <div className="grid md:grid-cols-3 gap-6">

   {blogs.map(blog => (

    <Link
     key={blog._id}
     to={`/blog/${blog._id}`}
     className="card p-4"
    >

     {blog.coverImage && (
      <img
       src={`http://localhost:5001${blog.coverImage}`}
       className="rounded mb-3"
       alt={blog.title}
      />
     )}

     <h3 className="font-semibold text-lg">
      {blog.title}
     </h3>

     <p className="text-gray-500 text-sm mt-2">
      {blog.content.slice(0,100)}...
     </p>

    </Link>

   ))}

  </div>

 </div>

 );

};

export default Blog;