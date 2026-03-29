import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { blogAPI } from "../../api/axios";
import { HiOutlinePlus, HiOutlinePencil, HiOutlineTrash, HiOutlineX } from "react-icons/hi";

const ManageBlogs = () => {

  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBlogs = async () => {
    try {

      const res = await blogAPI.getBlogs();
      setBlogs(res.data.data || []);

    } catch (error) {
      console.error("Error fetching blogs:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, []);

  const handleDelete = async (id) => {

    if (!window.confirm("Delete this blog?")) return;

    try {

      await blogAPI.deleteBlog(id);
      alert("Blog deleted");

      fetchBlogs();

    } catch (error) {

      alert(error.response?.data?.message || "Delete failed");

    }

  };

  if (loading) return <p className="p-6">Loading blogs...</p>;

  return (

    <div className="max-w-6xl mx-auto py-8">

      {/* Header */}
      <div className="flex justify-between items-center mb-6">

        <h1 className="text-2xl font-bold">
          Manage Blogs
        </h1>

        
        

      </div>

      <div className="bg-white shadow rounded">

        <table className="w-full text-sm">

          <thead className="bg-gray-100">
            <tr>
              <th className="p-3 text-left">Image</th>
              <th className="p-3 text-left">Title</th>
              <th className="p-3 text-left">Date</th>
              <th className="p-3 text-left">Actions</th>
            </tr>
          </thead>

          <tbody>

            {blogs.map((blog) => (

              <tr key={blog._id} className="border-b hover:bg-gray-50">

                {/* Image */}
                <td className="p-3">
                  <img
                    src={`http://localhost:5001${blog.coverImage}`}
                    alt={blog.title}
                    className="w-20 h-14 object-cover rounded"
                  />
                </td>

                {/* Title */}
                <td className="p-3 font-medium">
                  {blog.title}
                </td>

                {/* Date */}
                <td className="p-3">
                  {new Date(blog.createdAt).toLocaleDateString()}
                </td>

                {/* Actions */}
                <td className="p-3 flex gap-4">

                  <Link
                    to={`/admin/blogs/edit/${blog._id}`}
                    className="flex items-center gap-1 text-black-600 hover:text-blue-800"
                  >
                    <HiOutlinePencil className="w-5 h-5" />
                   
                  </Link>

                  <button
                    onClick={() => handleDelete(blog._id)}
                    className="flex items-center gap-1 text-red-600 hover:text-red-800"
                  >
                    <HiOutlineTrash className="w-5 h-5" /></button>

                </td>

              </tr>

            ))}

            {/* Empty State */}
            {blogs.length === 0 && (
              <tr>
                <td colSpan="4" className="p-8 text-center text-gray-500">

                  <div className="flex flex-col items-center gap-2">
                    <HiOutlineX className="w-8 h-8 text-gray-400" />
                    No blogs found
                  </div>

                </td>
              </tr>
            )}

          </tbody>

        </table>

      </div>

    </div>

  );

};

export default ManageBlogs;