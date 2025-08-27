import axios from "@/utils/axios.customize";
import { useEffect, useState } from "react";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  useDisclosure,
  Spinner,
  addToast,
  Select,
  SelectItem,
  Input,
  Tooltip,
  Badge,
} from "@heroui/react";
import {
  MagnifyingGlassIcon,
  InformationCircleIcon,
  ArrowUpOnSquareStackIcon,
  UserCircleIcon,
  EnvelopeIcon,
  CalendarIcon,
  ShoppingBagIcon,
  CheckCircleIcon,
  XCircleIcon,
  PlusIcon,
} from "@heroicons/react/24/outline";

export const UserAdmin = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingBtn, setLoadingBtn] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [filteredUsers, setFilteredUsers] = useState([]);

  const { isOpen, onOpen, onOpenChange } = useDisclosure();

  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    password: "",
    role: "client",
  });

  const [modalAction, setModalAction] = useState("view");

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        const response = await axios.get("/api/users/alluser");
        setUsers(response.data);
        console.log("Users:", response.data);
      } catch (error) {
        console.error("Lỗi khi lấy danh sách người dùng:", error);
        addToast({
          title: "Error",
          description: "Failed to fetch users",
          color: "danger",
          timeout: 2000,
        });
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  useEffect(() => {
    if (!users.length) return;

    let result = [...users];

    if (searchTerm.trim()) {
      result = result.filter(
        (user) =>
          user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          user.email.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (roleFilter) {
      result = result.filter((user) => {
        if (roleFilter === "admin") {
          return user.role === "admin" || user.isAdmin === true;
        } else if (roleFilter === "staff") {
          return user.role === "staff";
        } else {
          return user.role === "client" || (!user.role && !user.isAdmin);
        }
      });
    }

    if (statusFilter) {
      result = result.filter((user) => user.status === statusFilter);
    }

    setFilteredUsers(result);
  }, [users, searchTerm, roleFilter, statusFilter]);

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleRoleFilterChange = (e) => {
    setRoleFilter(e.target.value);
  };

  const handleStatusFilterChange = (e) => {
    setStatusFilter(e.target.value);
  };

  const clearFilters = () => {
    setSearchTerm("");
    setRoleFilter("");
    setStatusFilter("");
  };

  const handleViewUser = (user) => {
    setSelectedUser(user);
    onOpen();
  };

  const updateUserStatus = async (userId, newStatus) => {
    try {
      setLoadingBtn(true);
      const response = await axios.put(`/api/users/${userId}/status`, {
        status: newStatus,
      });

      setUsers(
        users.map((user) =>
          user._id === userId ? { ...user, status: newStatus } : user
        )
      );

      if (selectedUser && selectedUser._id === userId) {
        setSelectedUser({ ...selectedUser, status: newStatus });
      }

      addToast({
        title: "Update Status",
        description:
          response.data.message || "User status updated successfully",
        color: "success",
        timeout: 2000,
      });
    } catch (error) {
      console.error("Error updating user status:", error);
      addToast({
        title: "Error",
        description:
          error.response?.data?.msg || "Failed to update user status",
        color: "danger",
        timeout: 2000,
      });
    } finally {
      setLoadingBtn(false);
    }
  };

  const updateUserRole = async (userId, newRole) => {
    try {
      setLoadingBtn(true);
      const response = await axios.put(`/api/users/role/${userId}`, {
        role: newRole,
      });

      setUsers(
        users.map((user) =>
          user._id === userId ? { ...user, role: newRole } : user
        )
      );

      if (selectedUser && selectedUser._id === userId) {
        setSelectedUser({ ...selectedUser, role: newRole });
      }

      addToast({
        title: "Update Role",
        description: response.data.message || "User role updated successfully",
        color: "success",
        timeout: 2000,
      });
    } catch (error) {
      console.error("Error updating user role:", error);
      addToast({
        title: "Error",
        description: error.response?.data?.msg || "Failed to update user role",
        color: "danger",
        timeout: 2000,
      });
    } finally {
      setLoadingBtn(false);
    }
  };

  const formatDate = (dateString) => {
    const options = {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    };
    return new Date(dateString).toLocaleDateString("en-US", options);
  };

  const getUserRole = (user) => {
    if (user.role) return user.role;
    if (user.isAdmin) return "admin";
    return "client";
  };

  const getUserStatus = (user) => {
    return user.status || "Active";
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Active":
        return "bg-green-100 text-green-800";
      case "Warning":
        return "bg-yellow-100 text-yellow-800";
      case "Banned":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getRoleColor = (role) => {
    switch (role) {
      case "admin":
        return "bg-purple-100 text-purple-800";
      case "staff":
        return "bg-blue-100 text-blue-800";
      case "client":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const handleNewUserInputChange = (e) => {
    const { name, value } = e.target;
    setNewUser({ ...newUser, [name]: value });
  };

  const addNewUser = async () => {
    const form = document.getElementById("new-user-form");
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    try {
      setLoadingBtn(true);
      const response = await axios.post("/api/users/register-with-role", {
        name: newUser.name,
        email: newUser.email,
        password: newUser.password,
        role: newUser.role,
      });

      const fetchUsers = async () => {
        try {
          const response = await axios.get("/api/users/alluser");
          setUsers(response.data);
        } catch (error) {
          console.error("Lỗi khi lấy danh sách người dùng:", error);
        }
      };

      fetchUsers();

      onOpenChange(false);
      setNewUser({
        name: "",
        email: "",
        password: "",
        role: "client",
      });

      addToast({
        title: "Success",
        description: response.data.message || "User created successfully",
        color: "success",
        timeout: 2000,
      });
    } catch (error) {
      console.error("Error creating user:", error);
      addToast({
        title: "Error",
        description: error.response?.data?.msg || "Failed to create user",
        color: "danger",
        timeout: 2000,
      });
    } finally {
      setLoadingBtn(false);
    }
  };

  useEffect(() => {
    if (!isOpen) {
      setModalAction("view");
    }
  }, [isOpen]);

  return (
    <div className="h-full flex flex-col">
      {loading ? (
        <div className="flex justify-center items-center h-screen">
          <Spinner />
        </div>
      ) : (
        <div className="flex flex-col h-full">
          <div className="bg-white p-4 mb-2 rounded-lg shadow-sm">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <Input
                  type="text"
                  placeholder="Search by name or email"
                  value={searchTerm}
                  onChange={handleSearchChange}
                  variant="bordered"
                  startContent={
                    <MagnifyingGlassIcon className="w-5 h-5 text-gray-400" />
                  }
                />
              </div>

              <div>
                <Select
                  placeholder="All roles"
                  value={roleFilter}
                  onChange={handleRoleFilterChange}
                  variant="bordered"
                  selectedKeys={roleFilter ? [roleFilter] : []}
                >
                  <SelectItem key="" value="">
                    All roles
                  </SelectItem>
                  <SelectItem key="admin" value="admin">
                    Admin
                  </SelectItem>
                  <SelectItem key="staff" value="staff">
                    Staff
                  </SelectItem>
                  <SelectItem key="client" value="client">
                    Client
                  </SelectItem>
                </Select>
              </div>

              <div>
                <Select
                  placeholder="All statuses"
                  value={statusFilter}
                  onChange={handleStatusFilterChange}
                  variant="bordered"
                  selectedKeys={statusFilter ? [statusFilter] : []}
                >
                  <SelectItem key="" value="">
                    All statuses
                  </SelectItem>
                  <SelectItem key="Active" value="Active">
                    Active
                  </SelectItem>
                  <SelectItem key="Warning" value="Warning">
                    Warning
                  </SelectItem>
                  <SelectItem key="Banned" value="Banned">
                    Banned
                  </SelectItem>
                </Select>
              </div>

              <div className="flex items-end">
                <Button
                  color="default"
                  variant="flat"
                  onPress={clearFilters}
                  className="bg-gray-900 text-white font-medium"
                >
                  Clear filters
                </Button>
              </div>
            </div>

            <div className="mt-2 text-sm text-gray-500">
              Showing {filteredUsers.length} of {users.length} users
            </div>
          </div>

          <div className="flex-grow overflow-hidden">
            <div className="h-[calc(100vh-180px)] overflow-auto scrollbar-hide">
              <table className="table w-full text-gray-900 table-pin-rows table-pin-cols">
                <thead className="sticky top-0 bg-white z-10">
                  <tr className="text-gray-900 text-xl">
                    <th className="w-[5%] text-center">#</th>
                    <th className="w-[20%] text-center">Name</th>
                    <th className="w-[25%] text-center">Email</th>
                    <th className="w-[10%] text-center">Role</th>
                    <th className="w-[10%] text-center">Status</th>
                    <th className="w-[15%] text-center">Created At</th>
                    <th className="w-[15%] text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((user, index) => (
                    <tr key={user._id}>
                      <th className="text-center">{index + 1}</th>
                      <td className="text-center">
                        <div className="flex justify-center items-center">
                          {user.name}
                        </div>
                      </td>
                      <td className="text-center">
                        <div className="flex justify-center items-center">
                          {user.email}
                        </div>
                      </td>
                      <td className="text-center">
                        <div className="flex justify-center items-center">
                          <span
                            className={`${getRoleColor(
                              getUserRole(user)
                            )} px-3 py-1 rounded-full text-xs font-medium`}
                          >
                            {getUserRole(user)}
                          </span>
                        </div>
                      </td>
                      <td className="text-center">
                        <div className="flex justify-center items-center">
                          <span
                            className={`${getStatusColor(
                              getUserStatus(user)
                            )} px-3 py-1 rounded-full text-xs font-medium`}
                          >
                            {getUserStatus(user)}
                          </span>
                        </div>
                      </td>
                      <td className="text-center">
                        <div className="flex justify-center items-center">
                          {formatDate(user.createdAt)}
                        </div>
                      </td>
                      <td className="text-center">
                        <div className="flex space-x-2 items-center justify-center">
                          <Tooltip
                            content="View User Details"
                            color="foreground"
                          >
                            <InformationCircleIcon
                              className="w-6 cursor-pointer"
                              onClick={() => handleViewUser(user)}
                            />
                          </Tooltip>
                          <Tooltip
                            content={
                              getUserStatus(user) === "Active"
                                ? "Mark as Warning"
                                : "Activate User"
                            }
                            color="foreground"
                          >
                            {getUserStatus(user) === "Active" ? (
                              <XCircleIcon
                                className="w-6 cursor-pointer text-yellow-500"
                                onClick={() =>
                                  updateUserStatus(user._id, "Warning")
                                }
                              />
                            ) : (
                              <CheckCircleIcon
                                className="w-6 cursor-pointer text-green-500"
                                onClick={() =>
                                  updateUserStatus(user._id, "Active")
                                }
                              />
                            )}
                          </Tooltip>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredUsers.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  No users found matching your search criteria.
                </div>
              )}
            </div>
          </div>

          <div className="py-4 mt-auto">
            <div className="flex justify-end px-4">
              <Button
                className="bg-gray-900 text-white font-medium"
                startContent={<PlusIcon className="w-5 h-5" />}
                onPress={() => {
                  setModalAction("add");
                  setNewUser({
                    name: "",
                    email: "",
                    password: "",
                    role: "client",
                  });
                  onOpen();
                }}
              >
                Add new user
              </Button>
            </div>
          </div>

          <>
            <Modal
              backdrop="opaque"
              classNames={{
                backdrop:
                  "bg-gradient-to-t from-zinc-900 to-zinc-900/10 backdrop-opacity-20",
              }}
              isOpen={isOpen}
              onOpenChange={onOpenChange}
              size="3xl"
            >
              <ModalContent>
                {(onClose) => (
                  <>
                    <ModalHeader className="flex flex-col gap-1">
                      {modalAction === "view" ? "User Details" : "Add New User"}
                    </ModalHeader>
                    <ModalBody>
                      {modalAction === "view" && selectedUser ? (
                        <div className="space-y-6">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="bg-gray-50 p-4 rounded-lg">
                              <h3 className="font-medium text-lg mb-4">
                                Basic Information
                              </h3>
                              <div className="space-y-3">
                                <div className="flex items-center">
                                  <UserCircleIcon className="w-5 h-5 mr-2 text-gray-500" />
                                  <span className="font-medium mr-2">
                                    Name:
                                  </span>
                                  {selectedUser.name}
                                </div>
                                <div className="flex items-center">
                                  <EnvelopeIcon className="w-5 h-5 mr-2 text-gray-500" />
                                  <span className="font-medium mr-2">
                                    Email:
                                  </span>
                                  {selectedUser.email}
                                </div>
                                <div className="flex items-center">
                                  <CalendarIcon className="w-5 h-5 mr-2 text-gray-500" />
                                  <span className="font-medium mr-2">
                                    Created:
                                  </span>
                                  {formatDate(selectedUser.createdAt)}
                                </div>
                                <div className="flex items-center">
                                  <CalendarIcon className="w-5 h-5 mr-2 text-gray-500" />
                                  <span className="font-medium mr-2">
                                    Last Updated:
                                  </span>
                                  {formatDate(selectedUser.updatedAt)}
                                </div>
                              </div>
                            </div>

                            <div className="bg-gray-50 p-4 rounded-lg">
                              <h3 className="font-medium text-lg mb-4">
                                Account Status
                              </h3>
                              <div className="space-y-3">
                                <div className="flex items-center">
                                  <span className="font-medium mr-2">
                                    Role:
                                  </span>
                                  <span
                                    className={`${getRoleColor(
                                      getUserRole(selectedUser)
                                    )} px-3 py-1 rounded-full text-xs font-medium`}
                                  >
                                    {getUserRole(selectedUser)}
                                  </span>
                                </div>
                                <div className="flex items-center">
                                  <span className="font-medium mr-2">
                                    Status:
                                  </span>
                                  <span
                                    className={`${getStatusColor(
                                      getUserStatus(selectedUser)
                                    )} px-3 py-1 rounded-full text-xs font-medium`}
                                  >
                                    {getUserStatus(selectedUser)}
                                  </span>
                                </div>
                                <div className="flex items-center">
                                  <ShoppingBagIcon className="w-5 h-5 mr-2 text-gray-500" />
                                  <span className="font-medium mr-2">
                                    Total Orders:
                                  </span>
                                  {selectedUser.orders?.length || 0}
                                </div>
                              </div>

                              <div className="mt-6">
                                <h4 className="font-medium mb-2">
                                  Update Role
                                </h4>
                                <div className="flex space-x-2">
                                  <Select
                                    className="flex-grow"
                                    selectedKeys={[getUserRole(selectedUser)]}
                                    onChange={(e) =>
                                      setSelectedUser({
                                        ...selectedUser,
                                        role: e.target.value,
                                      })
                                    }
                                  >
                                    <SelectItem key="admin" value="admin">
                                      Admin
                                    </SelectItem>
                                    <SelectItem key="staff" value="staff">
                                      Staff
                                    </SelectItem>
                                    <SelectItem key="client" value="client">
                                      Client
                                    </SelectItem>
                                  </Select>
                                  <Button
                                    className="bg-gray-900 text-white"
                                    onPress={() =>
                                      updateUserRole(
                                        selectedUser._id,
                                        selectedUser.role || "client"
                                      )
                                    }
                                    isLoading={loadingBtn}
                                  >
                                    Update Role
                                  </Button>
                                </div>
                              </div>

                              <div className="mt-6">
                                <h4 className="font-medium mb-2">
                                  Update Status
                                </h4>
                                <div className="flex space-x-2">
                                  <Select
                                    className="flex-grow"
                                    selectedKeys={[getUserStatus(selectedUser)]}
                                    onChange={(e) =>
                                      setSelectedUser({
                                        ...selectedUser,
                                        status: e.target.value,
                                      })
                                    }
                                  >
                                    <SelectItem key="Active" value="Active">
                                      Active
                                    </SelectItem>
                                    <SelectItem key="Warning" value="Warning">
                                      Warning
                                    </SelectItem>
                                    <SelectItem key="Banned" value="Banned">
                                      Banned
                                    </SelectItem>
                                  </Select>
                                  <Button
                                    className="bg-gray-900 text-white"
                                    onPress={() =>
                                      updateUserStatus(
                                        selectedUser._id,
                                        selectedUser.status || "Active"
                                      )
                                    }
                                    isLoading={loadingBtn}
                                  >
                                    Update Status
                                  </Button>
                                </div>
                              </div>
                            </div>
                          </div>

                          {selectedUser.orders &&
                            selectedUser.orders.length > 0 && (
                              <div className="bg-gray-50 p-4 rounded-lg">
                                <h3 className="font-medium text-lg mb-4">
                                  Order History
                                </h3>
                                <div className="overflow-auto max-h-[200px] scrollbar-hide">
                                  <table className="table w-full">
                                    <thead className="sticky top-0 bg-gray-50 z-10">
                                      <tr>
                                        <th className="text-left">Order ID</th>
                                        <th className="text-center">Date</th>
                                        <th className="text-center">Status</th>
                                        <th className="text-right">Total</th>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {selectedUser.orders.map((order) => (
                                        <tr key={order._id}>
                                          <td className="text-left">
                                            <span className="text-sm font-mono">
                                              {order._id.substring(
                                                order._id.length - 8
                                              )}
                                            </span>
                                          </td>
                                          <td className="text-center">
                                            {formatDate(order.orderDate)}
                                          </td>
                                          <td className="text-center">
                                            <span
                                              className={`${
                                                order.status === "Pending"
                                                  ? "bg-yellow-100 text-yellow-800"
                                                  : order.status ===
                                                    "Processing"
                                                  ? "bg-blue-100 text-blue-800"
                                                  : order.status === "Shipped"
                                                  ? "bg-purple-100 text-purple-800"
                                                  : order.status === "Delivered"
                                                  ? "bg-green-100 text-green-800"
                                                  : "bg-red-100 text-red-800"
                                              } px-3 py-1 rounded-full text-xs font-medium`}
                                            >
                                              {order.status}
                                            </span>
                                          </td>
                                          <td className="text-right">
                                            {new Intl.NumberFormat("vi-VN", {
                                              style: "currency",
                                              currency: "VND",
                                            }).format(order.totalAmount)}
                                          </td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              </div>
                            )}
                        </div>
                      ) : (
                        <div className="space-y-6">
                          <div className="bg-gray-50 p-4 rounded-lg">
                            <h3 className="font-medium text-lg mb-4">
                              User Information
                            </h3>
                            <form
                              id="new-user-form"
                              autoComplete="off"
                              onSubmit={(e) => e.preventDefault()}
                            >
                              <div className="space-y-4">
                                <Input
                                  label="Full Name"
                                  name="name"
                                  value={newUser.name}
                                  onChange={handleNewUserInputChange}
                                  variant="bordered"
                                  placeholder="Enter user's full name"
                                  isRequired
                                  autoComplete="off"
                                />
                                <Input
                                  label="Email"
                                  name="email"
                                  value={newUser.email}
                                  onChange={handleNewUserInputChange}
                                  variant="bordered"
                                  placeholder="Enter user's email address"
                                  isRequired
                                  type="email"
                                  autoComplete="new-email"
                                />
                                <Input
                                  label="Password"
                                  name="password"
                                  value={newUser.password}
                                  onChange={handleNewUserInputChange}
                                  variant="bordered"
                                  type="password"
                                  placeholder="Enter a secure password"
                                  isRequired
                                  minLength={6}
                                  autoComplete="new-password"
                                />
                                <Select
                                  label="Role"
                                  name="role"
                                  value={newUser.role}
                                  onChange={(e) =>
                                    setNewUser({
                                      ...newUser,
                                      role: e.target.value,
                                    })
                                  }
                                  variant="bordered"
                                  autoComplete="off"
                                >
                                  <SelectItem key="admin" value="admin">
                                    Admin
                                  </SelectItem>
                                  <SelectItem key="staff" value="staff">
                                    Staff
                                  </SelectItem>
                                  <SelectItem key="client" value="client">
                                    Client
                                  </SelectItem>
                                </Select>
                              </div>
                            </form>
                          </div>
                        </div>
                      )}
                    </ModalBody>
                    <ModalFooter>
                      <Button
                        color="danger"
                        className="font-medium"
                        variant="light"
                        onPress={onClose}
                      >
                        Cancel
                      </Button>
                      {modalAction === "add" && (
                        <Button
                          className="bg-gray-900 text-white font-medium"
                          onPress={addNewUser}
                          isLoading={loadingBtn}
                        >
                          Create User
                        </Button>
                      )}
                    </ModalFooter>
                  </>
                )}
              </ModalContent>
            </Modal>
          </>
        </div>
      )}
    </div>
  );
};
