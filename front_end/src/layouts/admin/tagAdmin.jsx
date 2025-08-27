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
} from "@heroui/react";
import {
  TrashIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  InformationCircleIcon,
  ArrowUpTrayIcon,
} from "@heroicons/react/24/outline";

export const TagAdmin = () => {
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingBtn, setLoadingBtn] = useState(false);
  const [deleteTagId, setDeleteTagId] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [filteredTags, setFilteredTags] = useState([]);

  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const [action, setAction] = useState("");
  const [selectedTag, setSelectedTag] = useState({
    _id: "",
    name: "",
    description: "",
  });

  useEffect(() => {
    const fetchTags = async () => {
      try {
        setLoading(true);
        const response = await axios.get("/api/tags");
        setTags(response.data);
      } catch (error) {
        console.error("Lỗi khi lấy danh sách tag:", error);
        addToast({
          title: "Lỗi",
          description: "Không thể lấy danh sách tag",
          color: "danger",
          timeout: 2000,
        });
      } finally {
        setLoading(false);
      }
    };

    fetchTags();
  }, []);

  useEffect(() => {
    if (!tags.length) return;

    let result = [...tags];

    if (searchTerm.trim()) {
      result = result.filter(
        (tag) =>
          tag.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (tag.description &&
            tag.description.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    setFilteredTags(result);
  }, [tags, searchTerm]);

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const clearFilters = () => {
    setSearchTerm("");
  };

  const handleEditClick = (tag) => {
    setAction("Update");
    setSelectedTag(tag);
    onOpen();
  };

  const handleAddTagClick = () => {
    setAction("Add");
    setSelectedTag({
      _id: "",
      name: "",
      description: "",
    });
    onOpen();
  };

  const deleteTag = async (id) => {
    try {
      setLoadingBtn(true);
      await axios.delete(`/api/tags/${id}`);
      setTags(tags.filter((tag) => tag._id !== id));
      setDeleteTagId(null);

      addToast({
        title: "Xóa Tag",
        description: "Tag đã được xóa thành công",
        color: "success",
        timeout: 2000,
      });
    } catch (error) {
      console.error("Lỗi khi xóa tag:", error);
      addToast({
        title: "Lỗi",
        description: "Không thể xóa tag",
        color: "danger",
        timeout: 2000,
      });
    } finally {
      setLoadingBtn(false);
    }
  };

  const updateTag = async (tag) => {
    try {
      setLoadingBtn(true);
      const response = await axios.put(`/api/tags/${tag._id}`, {
        name: tag.name,
        description: tag.description,
      });

      setTags((prevTags) =>
        prevTags.map((t) => (t._id === tag._id ? { ...t, ...tag } : t))
      );

      addToast({
        title: "Cập nhật Tag",
        description: "Tag đã được cập nhật thành công",
        color: "success",
        timeout: 2000,
      });
    } catch (error) {
      console.error("Lỗi khi cập nhật tag:", error);
      addToast({
        title: "Lỗi",
        description: "Không thể cập nhật tag",
        color: "danger",
        timeout: 2000,
      });
    } finally {
      setLoadingBtn(false);
    }
  };

  const addTag = async (tag) => {
    try {
      setLoadingBtn(true);
      const response = await axios.post(`/api/tags`, {
        name: tag.name,
        description: tag.description,
      });

      setTags((prevTags) => [...prevTags, response.data]);
      setSelectedTag({
        _id: "",
        name: "",
        description: "",
      });

      addToast({
        title: "Thêm Tag",
        description: "Tag đã được thêm thành công",
        color: "success",
        timeout: 2000,
      });
    } catch (error) {
      console.error("Lỗi khi thêm tag:", error);
      addToast({
        title: "Lỗi",
        description: "Không thể thêm tag",
        color: "danger",
        timeout: 2000,
      });
    } finally {
      setLoadingBtn(false);
    }
  };

  const handleSubmit = () => {
    if (action === "Update") {
      updateTag(selectedTag);
      onOpenChange(false);
    } else {
      addTag(selectedTag);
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
          <div className="bg-white p-4 mb-2 rounded-lg shadow-sm">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Input
                  type="text"
                  placeholder="Search by tag name or description"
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
              Showing {filteredTags.length} of {tags.length} tags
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
                  {filteredTags.map((tag, index) => (
                    <tr key={tag._id}>
                      <th className="text-center">{index + 1}</th>
                      <td className="text-center">
                        <div className="flex justify-center items-center">
                          {tag.name}
                        </div>
                      </td>
                      <td className="text-center">
                        <div className="flex justify-center items-center">
                          {tag.description || "No description"}
                        </div>
                      </td>
                      <td className="text-center">
                        <div className="flex space-x-2 items-center justify-center">
                          <Tooltip content="Edit Tag" color="foreground">
                            <ArrowUpTrayIcon
                              className="w-6 cursor-pointer"
                              onClick={() => handleEditClick(tag)}
                            />
                          </Tooltip>

                          <Tooltip content="Delete Tag" color="foreground">
                            <TrashIcon
                              className="w-6 cursor-pointer"
                              onClick={() => setDeleteTagId(tag._id)}
                            />
                          </Tooltip>

                          {deleteTagId === tag._id && (
                            <Popover
                              isOpen={true}
                              onOpenChange={(open) =>
                                !open && setDeleteTagId(null)
                              }
                            >
                              <PopoverContent>
                                <div className="px-1 py-2">
                                  <h3 className="font-semibold text-sm">
                                    Are you sure you want to delete this tag?
                                  </h3>
                                  <div className="mt-2 flex gap-2">
                                    <Button
                                      className="bg-gray-900 text-white font-normal"
                                      onPress={() => deleteTag(tag._id)}
                                      isLoading={
                                        loadingBtn && deleteTagId === tag._id
                                      }
                                    >
                                      Confirm
                                    </Button>
                                    <Button
                                      className="bg-gray-300 text-black font-normal"
                                      onPress={() => setDeleteTagId(null)}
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

              {filteredTags.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  No tags found matching your search criteria.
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
                  setSelectedTag({
                    _id: "",
                    name: "",
                    description: "",
                  });
                  onOpen();
                }}
              >
                Add new tag
              </Button>
            </div>
          </div>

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
                    {action === "Update" ? "Update Tag" : "Add New Tag"}
                  </ModalHeader>
                  <ModalBody>
                    <div className="space-y-4">
                      <Input
                        label="Tag Name"
                        type="text"
                        variant="bordered"
                        value={selectedTag.name}
                        onChange={(e) =>
                          setSelectedTag({
                            ...selectedTag,
                            name: e.target.value,
                          })
                        }
                        placeholder="Enter tag name"
                      />
                      <Input
                        label="Description"
                        type="text"
                        variant="bordered"
                        value={selectedTag.description || ""}
                        onChange={(e) =>
                          setSelectedTag({
                            ...selectedTag,
                            description: e.target.value,
                          })
                        }
                        placeholder="Enter tag description"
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
                      {action === "Update" ? "Update Tag" : "Add Tag"}
                    </Button>
                  </ModalFooter>
                </>
              )}
            </ModalContent>
          </Modal>
        </div>
      )}
    </div>
  );
};
