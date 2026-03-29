import { useState } from "react";
import { blogAPI } from "../../api/axios";
import { useNavigate } from "react-router-dom";

const AddBlog = () => {

 const navigate = useNavigate();

 const [form, setForm] = useState({
  title:"",
  content:""
 });

 const [image,setImage] = useState(null);

 const handleSubmit = async (e) => {
  e.preventDefault();

  const formData = new FormData();

  formData.append("title", form.title);
  formData.append("content", form.content);
  formData.append("coverImage", form.coverImage);

  try {
    await blogAPI.createBlog(formData);

    alert("Blog created");
    navigate("/blog");

  } catch (err) {
    alert(err.response?.data?.message);
  }
};
 return (

 <div className="max-w-3xl mx-auto py-10">

  <h2 className="text-2xl font-bold mb-6">
   Add Blog
  </h2>

  <form onSubmit={handleSubmit} className="space-y-4">

   <input
    type="text"
    placeholder="Blog Title"
    onChange={(e)=>setForm({...form,title:e.target.value})}
    className="border p-3 w-full"
   />

  <input
 type="file"
 accept="image/*"
 onChange={(e) =>
  setForm({ ...form, coverImage: e.target.files[0] })
 }
/>

   <textarea
    placeholder="Blog Content"
    rows="6"
    onChange={(e)=>setForm({...form,content:e.target.value})}
    className="border p-3 w-full"
   />

   <button className="bg-primary-600 text-white px-6 py-2 rounded">
    Publish Blog
   </button>

  </form>

 </div>

 );
};

export default AddBlog;