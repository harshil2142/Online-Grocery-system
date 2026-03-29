import { useEffect, useState } from "react";
import { blogAPI } from "../api/axios";
import { useParams } from "react-router-dom";

const BlogDetail = () => {

 const { id } = useParams();

 const [blog,setBlog] = useState(null);

 useEffect(()=>{

  const fetchBlog = async () => {

   const res = await blogAPI.getBlog(id);

   setBlog(res.data.data);

  };

  fetchBlog();

 },[id]);

 if(!blog) return <p>Loading...</p>;

 return (

 <div className="container mx-auto py-10 max-w-3xl">

  <h1 className="text-3xl font-bold mb-4">
   {blog.title}
  </h1>

  {blog.coverImage && (
   <img
    src={`http://localhost:5001${blog.coverImage}`}
    className="rounded mb-6"
   />
  )}

  <p className="text-gray-700 whitespace-pre-line">
   {blog.content}
  </p>

 </div>

 );

};

export default BlogDetail;