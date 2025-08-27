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
  Popover,
  PopoverTrigger,
  PopoverContent,
  Input,
  Spinner,
  addToast,
  Tooltip,
  Select,
  SelectItem,
} from "@heroui/react";
import {
  ArrowUpTrayIcon,
  TrashIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  InformationCircleIcon,
} from "@heroicons/react/24/outline";

export const CategoryAdmin = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingBtn, setLoadingBtn] = useState(false);
  const [deleteCategoryId, setDeleteCategoryId] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [filteredCategories, setFilteredCategories] = useState([]);

  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const [action, setAction] = useState("");
  const [selectedCategory, setSelectedCategory] = useState({
    _id: "",
    name: "",
    description: "",
  });

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        const response = await axios.get("/api/categories");
        setCategories(response.data);
        console.log("Categories:", response.data);
      } catch (error) {
        console.error("Lỗi khi lấy danh mục:", error);
        addToast({
          title: "Error",
          description: "Failed to fetch categories",
          color: "danger",
          timeout: 2000,
        });
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  useEffect(() => {
    if (!categories.length) return;

    let result = [...categories];

    if (searchTerm.trim()) {
      result = result.filter(
        (category) =>
          category.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (category.description &&
            category.description
              .toLowerCase()
              .includes(searchTerm.toLowerCase()))
      );
    }

    setFilteredCategories(result);
  }, [categories, searchTerm]);

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const clearFilters = () => {
    setSearchTerm("");
  };

  const handleEditClick = (category) => {
    setAction("Update");
    setSelectedCategory(category);
    onOpen();
  };

  const deleteCategory = async (id) => {
    try {
      setLoadingBtn(true);
      await axios.delete(`/api/categories/${id}`);
      setCategories(categories.filter((category) => category._id !== id));
      setDeleteCategoryId(null);

      addToast({
        title: "Delete Category",
        description: "Category deleted successfully",
        color: "success",
        timeout: 2000,
      });
    } catch (error) {
      console.error("Lỗi khi xóa danh mục:", error);
      addToast({
        title: "Error",
        description: "Failed to delete category",
        color: "danger",
        timeout: 2000,
      });
    } finally {
      setLoadingBtn(false);
    }
  };

  const updateCategory = async (category) => {
    try {
      setLoadingBtn(true);
      const response = await axios.put(`/api/categories/${category._id}`, {
        name: category.name,
        description: category.description,
      });

      setCategories((prevCategories) =>
        prevCategories.map((cat) =>
          cat._id === category._id ? { ...cat, ...category } : cat
        )
      );

      addToast({
        title: "Update Category",
        description: "Category updated successfully",
        color: "success",
        timeout: 2000,
      });
    } catch (error) {
      console.error("Lỗi khi cập nhật danh mục:", error);
      addToast({
        title: "Error",
        description: "Failed to update category",
        color: "danger",
        timeout: 2000,
      });
    } finally {
      setLoadingBtn(false);
    }
  };

  const addCategory = async (category) => {
    try {
      setLoadingBtn(true);
      const response = await axios.post(`/api/categories`, {
        name: category.name,
        description: category.description,
      });

      setCategories((prevCategories) => [...prevCategories, response.data]);
      setSelectedCategory({
        _id: "",
        name: "",
        description: "",
      });

      addToast({
        title: "Add Category",
        description: "Category added successfully",
        color: "success",
        timeout: 2000,
      });
    } catch (error) {
      console.error("Lỗi khi thêm danh mục:", error);
      addToast({
        title: "Error",
        description: "Failed to add category",
        color: "danger",
        timeout: 2000,
      });
    } finally {
      setLoadingBtn(false);
    }
  };

  const handleSubmit = () => {
    if (action === "Update") {
      updateCategory(selectedCategory);
      onOpenChange(false);
    } else {
      addCategory(selectedCategory);
      onOpenChange(false);
    }
  };

  return (
    <div className="h-full flex flex-col">
      {loading ? (
        <div className="flex justify-center items-center h-screen">
          <Spinner />
        </div>
      ) : (
        <div className="flex flex-col h-full">
          {/* Phần tìm kiếm và lọc */}
          <div className="bg-white p-4 mb-2 rounded-lg shadow-sm">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Ô tìm kiếm */}
              <div>
                <Input
                  type="text"
                  placeholder="Search by category name or description"
                  value={searchTerm}
                  onChange={handleSearchChange}
                  variant="bordered"
                  startContent={
                    <MagnifyingGlassIcon className="w-5 h-5 text-gray-400" />
                  }
                />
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
              Showing {filteredCategories.length} of {categories.length}{" "}
              categories
            </div>
          </div>

          <div className="flex-grow overflow-hidden">
            <div className="h-[calc(100vh-180px)] overflow-auto scrollbar-hide">
              <table className="table w-full text-gray-900 table-pin-rows table-pin-cols">
                <thead className="sticky top-0 bg-white z-10">
                  <tr className="text-gray-900 text-xl">
                    <th className="w-[5%] text-center">#</th>
                    <th className="w-[30%] text-center">Name</th>
                    <th className="w-[50%] text-center">Description</th>
                    <th className="w-[15%] text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCategories.map((category, index) => (
                    <tr key={category._id}>
                      <th className="text-center">{index + 1}</th>
                      <td className="text-center">
                        <div className="flex justify-center items-center">
                          {category.name}
                        </div>
                      </td>
                      <td className="text-center">
                        <div className="flex justify-center items-center">
                          {category.description || "No description"}
                        </div>
                      </td>
                      <td className="text-center">
                        <div className="flex space-x-2 items-center justify-center">
                          <Tooltip content="Edit Category" color="foreground">
                            <ArrowUpTrayIcon
                              className="w-6 cursor-pointer"
                              onClick={() => handleEditClick(category)}
                            />
                          </Tooltip>

                          <Tooltip content="Delete Category" color="foreground">
                            <TrashIcon
                              className="w-6 cursor-pointer"
                              onClick={() => setDeleteCategoryId(category._id)}
                            />
                          </Tooltip>

                          {deleteCategoryId === category._id && (
                            <Popover
                              isOpen={true}
                              onOpenChange={(open) =>
                                !open && setDeleteCategoryId(null)
                              }
                            >
                              <PopoverContent>
                                <div className="px-1 py-2">
                                  <h3 className="font-semibold text-sm">
                                    Are you sure you want to delete this
                                    category?
                                  </h3>
                                  <div className="mt-2 flex gap-2">
                                    <Button
                                      className="bg-gray-900 text-white font-normal"
                                      onPress={() =>
                                        deleteCategory(category._id)
                                      }
                                      isLoading={
                                        loadingBtn &&
                                        deleteCategoryId === category._id
                                      }
                                    >
                                      Confirm
                                    </Button>
                                    <Button
                                      className="bg-gray-300 text-black font-normal"
                                      onPress={() => setDeleteCategoryId(null)}
                                    >
                                      Cancel
                                    </Button>
                                  </div>
                                </div>
                              </PopoverContent>
                            </Popover>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredCategories.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  No categories found matching your search criteria.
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
                  setAction("Add");
                  setSelectedCategory({
                    _id: "",
                    name: "",
                    description: "",
                  });
                  onOpen();
                }}
              >
                Add new category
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
              size="2xl"
            >
              <ModalContent>
                {(onClose) => (
                  <>
                    <ModalHeader className="flex flex-col gap-1">
                      {action === "Update"
                        ? "Update Category"
                        : "Add New Category"}
                    </ModalHeader>
                    <ModalBody>
                      <div className="space-y-4">
                        <Input
                          label="Category Name"
                          type="text"
                          variant="bordered"
                          value={selectedCategory.name}
                          onChange={(e) =>
                            setSelectedCategory({
                              ...selectedCategory,
                              name: e.target.value,
                            })
                          }
                          placeholder="Enter category name"
                        />
                        <Input
                          label="Description"
                          type="text"
                          variant="bordered"
                          value={selectedCategory.description || ""}
                          onChange={(e) =>
                            setSelectedCategory({
                              ...selectedCategory,
                              description: e.target.value,
                            })
                          }
                          placeholder="Enter category description"
                        />
                      </div>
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
                      <Button
                        className="bg-gray-900 text-white font-medium"
                        onPress={handleSubmit}
                        isLoading={loadingBtn}
                      >
                        {action === "Update"
                          ? "Update Category"
                          : "Add Category"}
                      </Button>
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
