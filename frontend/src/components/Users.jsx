
import { useEffect, useMemo, useState } from "react";
import API from "../services/api";
import "./Users.css";

const initialForm = {
    name: "",
    email: "",
    gender: "",
    telephone: "",
    age: ""
};

function Users() {
    const [users, setUsers] = useState([]);
    const [form, setForm] = useState(initialForm);
    const [editingId, setEditingId] = useState(null);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState(null);
    const [message, setMessage] = useState(null);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const response = await API.get("/users");
            setUsers(Array.isArray(response.data) ? response.data : []);
        } catch (error) {
            console.error("Error fetching users:", error);
            setMessage({
                type: "error",
                text: "Unable to load users. Please try again."
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const filteredUsers = useMemo(() => {
        const query = search.toLowerCase().trim();

        if (!query) return users;

        return users.filter(user =>
            [user.name, user.email, user.telephone, user.gender]
                .some(value =>
                    String(value || "").toLowerCase().includes(query)
                )
        );
    }, [users, search]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const resetForm = () => {
        setForm(initialForm);
        setEditingId(null);
        setMessage(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setMessage(null);

            if (editingId !== null) {
                await API.put(`/users/${editingId}`, form);

                setMessage({
                    type: "success",
                    text: "User updated successfully!"
                });
            } else {
                await API.post("/users", form);

                setMessage({
                    type: "success",
                    text: "User added successfully!"
                });
            }

            resetForm();
            await fetchUsers();

        } catch (error) {
            console.error("Error saving user:", error.response?.data || error);

            setMessage({
                type: "error",
                text: error.response?.data?.message || "Unable to save user."
            });
        } finally {
            setSaving(false);
        }
    };

    const editUser = (user) => {
        setEditingId(user.id);

        setForm({
            name: user.name || "",
            email: user.email || "",
            gender: user.gender || "",
            telephone: user.telephone || "",
            age: user.age ?? ""
        });

        setMessage(null);

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    const deleteUser = async (id) => {
        if (!window.confirm("Are you sure you want to delete this user?")) {
            return;
        }

        try {
            setDeletingId(id);
            await API.delete(`/users/${id}`);

            setUsers(prev => prev.filter(user => user.id !== id));

            setMessage({
                type: "success",
                text: "User deleted successfully!"
            });

            if (editingId === id) {
                resetForm();
            }
        } catch (error) {
            console.error("Error deleting user:", error);

            setMessage({
                type: "error",
                text: "Unable to delete user."
            });
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <div className="users-page">
            <div className="container">
                <div className="users-container">

                    {/* Page Header */}
                    <div className="users-header">
                        <div>
                            <span className="users-eyebrow">ADMINISTRATION</span>
                            <h2>User Management</h2>
                            <p>Manage your users, information and accounts.</p>
                        </div>

                        <button
                            className="users-refresh-btn"
                            onClick={fetchUsers}
                            type="button"
                            disabled={loading}
                        >
                            ↻ Refresh
                        </button>
                    </div>

                    {/* Summary */}
                    <div className="users-summary">
                        <div className="summary-card">
                            <div className="summary-icon">♙</div>
                            <div>
                                <span>Total Users</span>
                                <h3>{users.length}</h3>
                            </div>
                        </div>

                        <div className="summary-card">
                            <div className="summary-icon">⌕</div>
                            <div>
                                <span>Search Results</span>
                                <h3>{filteredUsers.length}</h3>
                            </div>
                        </div>
                    </div>

                    {/* Notifications */}
                    {message && (
                        <div className={`users-alert ${message.type}`}>
                            <span>{message.type === "success" ? "✓" : "!"}</span>
                            {message.text}
                            <button
                                type="button"
                                onClick={() => setMessage(null)}
                                aria-label="Dismiss notification"
                            >
                                ×
                            </button>
                        </div>
                    )}

                    <div className="users-layout">

                        {/* Add / Edit Form */}
                        <div className="users-form-card">
                            <div className="section-heading">
                                <div>
                                    <span className="section-label">
                                        USER DETAILS
                                    </span>
                                    <h4>{editingId !== null ? "Edit User" : "Add New User"}</h4>
                                </div>

                                <span className="form-heading-icon">＋</span>
                            </div>

                            <form onSubmit={handleSubmit}>
                                <div className="user-form-group">
                                    <label htmlFor="first_name">First Name *</label>
                                    <input
                                        id="first_name"
                                        className="user-input"
                                        name="first_name"
                                        placeholder="Enter First Name"
                                        value={form.first_name}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="user-form-group">
                                    <label htmlFor="last_name">Last Name *</label>
                                    <input
                                        id="last_name"
                                        className="user-input"
                                        name="last_name"
                                        placeholder="Enter Last Name"
                                        value={form.last_name}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="user-form-group">
                                    <label htmlFor="email">Email Address *</label>
                                    <input
                                        id="email"
                                        className="user-input"
                                        name="email"
                                        type="email"
                                        placeholder="example@email.com"
                                        value={form.email}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="user-form-group">
                                    <label htmlFor="telephone">Telephone</label>
                                    <input
                                        id="telephone"
                                        className="user-input"
                                        name="telephone"
                                        type="tel"
                                        placeholder="Enter phone number"
                                        value={form.telephone}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="user-form-row">
                                    <div className="user-form-group">
                                        <label htmlFor="gender">Gender</label>
                                        <select
                                            id="gender"
                                            className="user-input"
                                            name="gender"
                                            value={form.gender}
                                            onChange={handleChange}
                                        >
                                            <option value="">Select</option>
                                            <option value="Male">Male</option>
                                            <option value="Female">Female</option>
                                            <option value="Other">Other</option>
                                        </select>
                                    </div>

                                    <div className="user-form-group">
                                        <label htmlFor="age">Age</label>
                                        <input
                                            id="age"
                                            className="user-input"
                                            name="age"
                                            type="number"
                                            min="1"
                                            placeholder="Age"
                                            value={form.age}
                                            onChange={handleChange}
                                        />
                                    </div>
                                </div>

                                <div className="user-form-actions">
                                    <button
                                        className="user-submit-btn"
                                        type="submit"
                                        disabled={saving}
                                    >
                                        {saving
                                            ? "Saving..."
                                            : editingId !== null
                                                ? "✓ Update User"
                                                : "+ Add User"}
                                    </button>

                                    {editingId !== null && (
                                        <button
                                            className="user-cancel-btn"
                                            type="button"
                                            onClick={resetForm}
                                            disabled={saving}
                                        >
                                            Cancel
                                        </button>
                                    )}
                                </div>
                            </form>
                        </div>

                        {/* User List */}
                        <div className="users-table-card">
                            <div className="users-table-header">
                                <div>
                                    <span className="section-label">DIRECTORY</span>
                                    <h4>All Users</h4>
                                    <p>View and manage registered users.</p>
                                </div>

                                <span className="users-count">
                                    {users.length} Users
                                </span>
                            </div>

                            {/* Search */}
                            <div className="users-search">
                                <span>⌕</span>
                                <input
                                    type="search"
                                    placeholder="Search by name, email, phone..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </div>

                            <div className="table-responsive">
                                <table className="users-table">
                                    <thead>
                                        <tr>
                                            <th>ID</th>
                                            <th>User</th>
                                            <th>Contact</th>
                                            <th>Gender</th>
                                            <th>Age</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {loading ? (
                                            <tr>
                                                <td colSpan="6" className="empty-state">
                                                    Loading users...
                                                </td>
                                            </tr>
                                        ) : filteredUsers.length === 0 ? (
                                            <tr>
                                                <td colSpan="6" className="empty-state">
                                                    <div className="empty-icon">♙</div>
                                                    <strong>No users found</strong>
                                                    <p>
                                                        {search
                                                            ? "Try a different search term."
                                                            : "Add your first user to get started."}
                                                    </p>
                                                </td>
                                            </tr>
                                        ) : (
                                            filteredUsers.map(user => (
                                                <tr key={user.id}>
                                                    <td>
                                                        <span className="user-id">
                                                            #{user.id}
                                                        </span>
                                                    </td>

                                                    <td>
                                                        <div className="user-info">
                                                            <div className="user-avatar">
                                                                {(user.name || "U")
                                                                    .charAt(0)
                                                                    .toUpperCase()}
                                                            </div>
                                                            <div>
                                                                <strong>{user.name}</strong>
                                                                <small>{user.email}</small>
                                                            </div>
                                                        </div>
                                                    </td>

                                                    <td>{user.telephone || "—"}</td>

                                                    <td>
                                                        <span className="gender-badge">
                                                            {user.gender || "—"}
                                                        </span>
                                                    </td>

                                                    <td>{user.age || "—"}</td>

                                                    <td>
                                                        <div className="user-actions">
                                                            <button
                                                                type="button"
                                                                className="edit-btn"
                                                                onClick={() => editUser(user)}
                                                                title="Edit user"
                                                            >
                                                                Edit
                                                            </button>

                                                            <button
                                                                type="button"
                                                                className="delete-btn"
                                                                onClick={() => deleteUser(user.id)}
                                                                disabled={deletingId === user.id}
                                                                title="Delete user"
                                                            >
                                                                {deletingId === user.id
                                                                    ? "..."
                                                                    : "Delete"}
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            <div className="users-table-footer">
                                Showing {filteredUsers.length} of {users.length} users
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Users;
