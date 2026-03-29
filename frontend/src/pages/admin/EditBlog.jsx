import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { blogAPI } from "../../api/axios";
import { HiOutlinePencil, HiOutlineX } from "react-icons/hi";

const EditBlog = () => {

  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    content: "",
    coverImage: null
  });

  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(true);

  // Fetch blog
  useEffect(() => {

    const fetchBlog = async () => {

      try {

        const res = await blogAPI.getBlog(id);
        const blog = res.data.data;

        setForm({
          title: blog.title || "",
          content: blog.content || "",
          coverImage: null
        });

        setPreview(`http://localhost:5001${blog.coverImage}`);

      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }

    };

    fetchBlog();

  }, [id]);



  const handleChange = (e) => {

    setForm({
      ...form,
      [e.target.name]: e.target.value
    });

  };


  const handleImageChange = (e) => {

    const file = e.target.files[0];

    if(file){
      setForm({ ...form, coverImage: file });
      setPreview(URL.createObjectURL(file));
    }

  };


  const handleSubmit = async (e) => {

    e.preventDefault();

    const formData = new FormData();
    formData.append("title", form.title);
    formData.append("content", form.content);

    if(form.coverImage){
      formData.append("coverImage", form.coverImage);
    }

    try {

      await blogAPI.updateBlog(id, formData);

      alert("Blog updated successfully");
      navigate("/admin/blogs");

    } catch (error) {

      alert(error.response?.data?.message || "Update failed");

    }

  };


  if (loading) return <p className="p-6">Loading...</p>;


  return (

    <div className="max-w-3xl mx-auto py-8">

      {/* Header */}
      <div className="flex items-center justify-between mb-6">

        <h2 className="text-2xl font-bold flex items-center gap-2">
          <HiOutlinePencil className="text-primary-600 w-6 h-6" />
          Edit Blog
        </h2>

        <button
          onClick={() => navigate("/admin/blogs")}
          className="flex items-center gap-1 text-gray-500 hover:text-red-500"
        >
          <HiOutlineX className="w-5 h-5" />
          Cancel
        </button>

      </div>


      <form onSubmit={handleSubmit} className="space-y-4">

        {/* Title */}
        <input
          type="text"
          name="title"
          placeholder="Blog Title"
          value={form.title}
          onChange={handleChange}
          className="border p-3 w-full rounded"
          required
        />

        {/* Upload Image */}
        <input
          type="file"
          accept="image/*"
          onChange={handleImageChange}
          className="border p-3 w-full rounded"
        />

        {/* Image Preview */}
        {preview && (
          <img
            src={preview}
            alt="Preview"
            className="w-full h-60 object-cover rounded"
          />
        )}

        {/* Description */}
        <textarea
          name="content"
          rows="6"
          placeholder="Blog Description"
          value={form.content}
          onChange={handleChange}
          className="border p-3 w-full rounded"
          required
        />

        {/* Buttons */}
        <div className="flex gap-3">

          <button
            type="submit"
            className="flex items-center gap-2 bg-primary-600 text-white px-6 py-2 rounded hover:bg-primary-700"
          >
            <HiOutlinePencil className="w-5 h-5" />
            Update Blog
          </button>

          <button
            type="button"
            onClick={() => navigate("/admin/blogs")}
            className="flex items-center gap-2 border px-6 py-2 rounded hover:bg-gray-100"
          >
            <HiOutlineX className="w-5 h-5" />
            Cancel
          </button>

        </div>

      </form>

    </div>

  );

};

export default EditBlog;