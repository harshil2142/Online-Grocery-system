import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProfile, updateProfile, addAddress, deleteAddress } from '../store/slices/authSlice';
import Loader from '../components/common/Loader';
import toast from 'react-hot-toast';
import { HiOutlineUser, HiOutlineLocationMarker, HiOutlineTrash, HiOutlinePencil } from 'react-icons/hi';

const Profile = () => {
  const dispatch = useDispatch();
  const { profile, loading } = useSelector((state) => state.auth);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '' });
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [newAddress, setNewAddress] = useState({
    label: 'Home', fullName: '', phone: '', addressLine1: '', addressLine2: '',
    city: '', state: '', pincode: '', isDefault: false,
  });

  useEffect(() => {
    dispatch(fetchProfile());
  }, [dispatch]);

  useEffect(() => {
    if (profile) {
      setFormData({ name: profile.name, email: profile.email });
    }
  }, [profile]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    await dispatch(updateProfile(formData));
    setEditMode(false);
    toast.success('Profile updated');
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    await dispatch(addAddress(newAddress));
    setShowAddAddress(false);
    setNewAddress({ label: 'Home', fullName: '', phone: '', addressLine1: '', addressLine2: '', city: '', state: '', pincode: '', isDefault: false });
    toast.success('Address added');
  };

  const handleDeleteAddress = async (id) => {
    if (window.confirm('Delete this address?')) {
      await dispatch(deleteAddress(id));
      toast.success('Address deleted');
    }
  };

  if (loading || !profile) return <Loader />;

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">My Profile</h1>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Profile Info */}
        <div className="md:col-span-1">
          <div className="card p-5 text-center">
            <div className="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <HiOutlineUser className="w-10 h-10 text-primary-600" />
            </div>
            <h2 className="font-semibold text-gray-900">{profile.name}</h2>
            <p className="text-sm text-gray-500">{profile.email}</p>
            <p className="text-sm text-gray-500">{profile.phone}</p>
            <span className="badge bg-primary-100 text-primary-700 mt-2 capitalize">{profile.role}</span>
          </div>
        </div>

        {/* Edit Profile & Addresses */}
        <div className="md:col-span-2 space-y-6">
          {/* Edit Profile */}
          <div className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-gray-900">Personal Information</h2>
              <button onClick={() => setEditMode(!editMode)} className="text-sm text-primary-600 hover:underline flex items-center gap-1">
                <HiOutlinePencil className="w-4 h-4" /> {editMode ? 'Cancel' : 'Edit'}
              </button>
            </div>
            {editMode ? (
              <form onSubmit={handleUpdateProfile} className="space-y-3">
                <div>
                  <label className="text-sm font-medium text-gray-700">Name</label>
                  <input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="input-field" />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Email</label>
                  <input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className="input-field" />
                </div>
                <button type="submit" className="btn-primary text-sm">Save Changes</button>
              </form>
            ) : (
              <div className="space-y-2 text-sm">
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-500">Name</span>
                  <span className="font-medium">{profile.name}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-500">Email</span>
                  <span className="font-medium">{profile.email}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-500">Phone</span>
                  <span className="font-medium">{profile.phone}</span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-gray-500">Verified</span>
                  <span className={`font-medium ${profile.isVerified ? 'text-green-600' : 'text-yellow-600'}`}>
                    {profile.isVerified ? 'Yes' : 'Pending'}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Addresses */}
          <div className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-gray-900 flex items-center gap-2">
                <HiOutlineLocationMarker className="w-5 h-5" /> Saved Addresses
              </h2>
              <button onClick={() => setShowAddAddress(!showAddAddress)} className="text-sm text-primary-600 hover:underline">
                {showAddAddress ? 'Cancel' : '+ Add New'}
              </button>
            </div>

            {showAddAddress && (
              <form onSubmit={handleAddAddress} className="grid grid-cols-2 gap-3 mb-4 p-4 bg-gray-50 rounded-lg">
                <select value={newAddress.label} onChange={(e) => setNewAddress({ ...newAddress, label: e.target.value })} className="input-field text-sm col-span-2">
                  <option value="Home">Home</option>
                  <option value="Work">Work</option>
                  <option value="Other">Other</option>
                </select>
                <input value={newAddress.fullName} onChange={(e) => setNewAddress({ ...newAddress, fullName: e.target.value })} placeholder="Full Name" className="input-field text-sm" required />
                <input value={newAddress.phone} onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })} placeholder="Phone" className="input-field text-sm" required />
                <input value={newAddress.addressLine1} onChange={(e) => setNewAddress({ ...newAddress, addressLine1: e.target.value })} placeholder="Address Line 1" className="input-field text-sm col-span-2" required />
                <input value={newAddress.addressLine2} onChange={(e) => setNewAddress({ ...newAddress, addressLine2: e.target.value })} placeholder="Address Line 2" className="input-field text-sm col-span-2" />
                <input value={newAddress.city} onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })} placeholder="City" className="input-field text-sm" required />
                <input value={newAddress.state} onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })} placeholder="State" className="input-field text-sm" required />
                <input value={newAddress.pincode} onChange={(e) => setNewAddress({ ...newAddress, pincode: e.target.value })} placeholder="Pincode" className="input-field text-sm" required />
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={newAddress.isDefault} onChange={(e) => setNewAddress({ ...newAddress, isDefault: e.target.checked })} className="accent-primary-600" />
                  Set as default
                </label>
                <button type="submit" className="btn-primary text-sm col-span-2">Save Address</button>
              </form>
            )}

            <div className="space-y-3">
              {profile.addresses?.map((addr) => (
                <div key={addr._id} className="flex items-start justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-sm">{addr.fullName}</span>
                      <span className="badge bg-gray-200 text-gray-600">{addr.label}</span>
                      {addr.isDefault && <span className="badge bg-primary-100 text-primary-700">Default</span>}
                    </div>
                    <p className="text-sm text-gray-600">
                      {addr.addressLine1}{addr.addressLine2 && `, ${addr.addressLine2}`}, {addr.city}, {addr.state} - {addr.pincode}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">Phone: {addr.phone}</p>
                  </div>
                  <button onClick={() => handleDeleteAddress(addr._id)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded">
                    <HiOutlineTrash className="w-4 h-4" />
                  </button>
                </div>
              ))}
              {(!profile.addresses || profile.addresses.length === 0) && !showAddAddress && (
                <p className="text-sm text-gray-500 text-center py-4">No addresses saved</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
