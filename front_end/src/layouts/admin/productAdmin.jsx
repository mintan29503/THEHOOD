import axios from "@/utils/axios.customize";
import { Pencil, Trash2, Settings, Inbox } from "lucide-react";
import { useEffect, useRef, useState } from "react";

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
  Select,
  SelectItem,
  Spinner,
  addToast,
  Tooltip,
} from "@heroui/react";
import { PlusOutlined } from "@ant-design/icons";
import { Image, Upload } from "antd";
import {
  ArrowUpOnSquareIcon,
  ArrowUpOnSquareStackIcon,
  ArrowUpTrayIcon,
  InboxArrowDownIcon,
  MagnifyingGlassIcon,
  PlusIcon,
  RectangleStackIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";

const beforeUpload = async (file) => {
  if (file.size > 5 * 1024 * 1024) {
    addToast({
      title: "File too large",
      description: "Image must be smaller than 5MB",
      color: "danger",
      timeout: 2000,
    });
    return Upload.LIST_IGNORE;
  }

  const isImage = file.type.startsWith("image/");
  if (!isImage) {
    addToast({
      title: "Invalid file",
      description: "You can only upload image files",
      color: "danger",
      timeout: 2000,
    });
    return Upload.LIST_IGNORE;
  }

  try {
    const previewUrl = URL.createObjectURL(file);
    file.thumbUrl = previewUrl;

    file.originFileObj = file;
    file.uid = `new-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    file.isNew = true;

    return false;
  } catch (error) {
    console.error("Error processing image:", error);
    return Upload.LIST_IGNORE;
  }
};

export const ProductAdmin = () => {
  const [loadingbtn, setLoadingBtn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewImage, setPreviewImage] = useState("");
  const [fileList, setFileList] = useState([]);
  const [animals, setAnimals] = useState([]);
  const [tagList, setTagList] = useState([]);
  const [value, setValue] = useState("");
  const [product, setProduct] = useState({
    name: "",
    description: "",
    category: "",
    price: "",
    images: [],
    tagIds: [],
  });
  const [deleteProductId, setDeleteProductId] = useState(null);
  const [action, setAction] = useState("");

  const {
    isOpen: isVariationOpen,
    onOpen: onVariationOpen,
    onOpenChange: onVariationOpenChange,
  } = useDisclosure();
  const [selectedProductForVariation, setSelectedProductForVariation] =
    useState(null);
  const [variations, setVariations] = useState([]);
  const [newVariation, setNewVariation] = useState({
    color: "",
    size: "",
    stockQuantity: "",
  });
  const [editingVariationId, setEditingVariationId] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [tagFilter, setTagFilter] = useState("");
  const [filteredProducts, setFilteredProducts] = useState([]);

  const [selectedTags, setSelectedTags] = useState(new Set([]));

  const handlePreview = async (file) => {
    if (!file.url && !file.preview) {
      file.preview = URL.createObjectURL(file.originFileObj);
    }
    setPreviewImage(file.url || file.preview);
    setPreviewOpen(true);
  };

  const handleChange = ({ fileList: newFileList }) => {
    const sortedFileList = [...newFileList].sort((a, b) => {
      if (a.isNew && b.isNew) {
        return a.uid.localeCompare(b.uid);
      }
      return 0;
    });

    setFileList(sortedFileList);
  };

  const handleRemove = (file) => {
    console.log("Removing file:", file);
    setFileList(fileList.filter((item) => item.uid !== file.uid));
  };

  const uploadButton = (
    <button
      style={{
        border: 0,
        background: "none",
      }}
      type="button"
    >
      <PlusOutlined />
      <div style={{ marginTop: 8 }}>Upload</div>
    </button>
  );

  const handleSelectionChange = (e) => {
    setValue(e.target.value);
    setProduct({ ...product, category: e.target.value });
  };

  const handleTagChange = (keys) => {
    console.log("Tag selection changed:", keys);
    setSelectedTags(keys);
    setProduct({ ...product, tagIds: Array.from(keys) });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setProduct({ ...product, [name]: value });
  };

  const handleAddProduct = async () => {
    try {
      setLoadingBtn(true);
      const formData = new FormData();
      formData.append("name", product.name);
      formData.append("categoryId", product.category);
      formData.append("description", product.description);
      formData.append("price", product.price);

      const tagIds = product.tagIds || [];
      if (tagIds.length > 0) {
        console.log("Adding tagIds to form:", tagIds);
        formData.append("tagIds", JSON.stringify(tagIds));
      }

      fileList.forEach((file) => {
        formData.append("images", file.originFileObj);
      });

      console.log("FormData content for add:");
      formData.forEach((value, key) => {
        console.log(
          `${key}: ${value instanceof File ? `File: ${value.name}` : value}`
        );
      });

      const response = await axios.post("/api/products", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      console.log("Product added successfully:", response.data);
      if (Array.isArray(response.data)) {
        setProducts((prevProducts) => [...prevProducts, response.data[0]]);
      } else {
        setProducts((prevProducts) => [...prevProducts, response.data]);
      }
      onOpenChange(false);
      setProduct({
        name: "",
        description: "",
        category: "",
        price: "",
        images: [],
        tagIds: [],
      });
      setFileList([]);
      setValue("");
      setSelectedTags(new Set([]));
      setLoadingBtn(false);

      addToast({
        title: "Add product",
        description: "Product added successfully",
        color: "success",
        timeout: 2000,
      });
    } catch (error) {
      setLoadingBtn(false);
      console.error("Error adding product:", error);
      addToast({
        title: "Add product",
        description: "Product added failed",
        color: "danger",
        timeout: 2000,
      });
    }
  };

  const deleteProduct = async (id) => {
    try {
      setLoadingBtn(true);
      await axios.delete(`/api/products/${id}`);
      setProducts(products.filter((product) => product._id !== id));
      setDeleteProductId(null);
      setLoadingBtn(false);

      addToast({
        title: "Delete product",
        description: "Product deleted successfully",
        color: "success",
        timeout: 2000,
      });
    } catch (error) {
      setLoadingBtn(false);
      console.error("Error deleting product:", error);
      addToast({
        title: "Delete product",
        description: "Failed to delete product",
        color: "danger",
        timeout: 2000,
      });
    }
  };

  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const [products, setProducts] = useState([]);
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await axios.get("/api/products");
        setProducts(response.data);
        console.log(response.data);
      } catch (error) {
        console.error("Lỗi khi lấy danh sách sản phẩm:", error);
      } finally {
        setLoading(false);
      }
    };

    const fetchCategories = async () => {
      try {
        const response = await axios.get("/api/categories");
        setAnimals(
          response.data.map((category) => ({
            key: category._id,
            label: category.name,
          }))
        );
      } catch (error) {
        console.error("Lỗi khi lấy danh sách danh mục:", error);
      } finally {
        setLoading(false);
      }
    };

    const fetchTags = async () => {
      try {
        const response = await axios.get("/api/tags");
        setTagList(
          response.data.map((tag) => ({
            key: tag._id,
            label: tag.name,
          }))
        );
      } catch (error) {
        console.error("Lỗi khi lấy danh sách tag:", error);
      }
    };

    setLoading(true);
    fetchCategories();
    fetchTags();
    fetchProducts();
  }, []);

  useEffect(() => {
    if (!products.length) return;

    let result = [...products];

    if (searchTerm.trim()) {
      result = result.filter((product) =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (categoryFilter) {
      result = result.filter(
        (product) => product.category._id === categoryFilter
      );
    }

    if (tagFilter) {
      result = result.filter(
        (product) =>
          product.tags && product.tags.some((tag) => tag._id === tagFilter)
      );
    }

    setFilteredProducts(result);
  }, [products, searchTerm, categoryFilter, tagFilter]);

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleCategoryFilterChange = (e) => {
    setCategoryFilter(e.target.value);
  };

  const handleTagFilterChange = (e) => {
    setTagFilter(e.target.value);
  };

  const clearFilters = () => {
    setSearchTerm("");
    setCategoryFilter("");
    setTagFilter("");
  };

  const handleEditClick = (product) => {
    setAction("Update");
    console.log("Editing product:", product);

    const tagIds =
      product.tags && Array.isArray(product.tags)
        ? product.tags.map((tag) => tag._id)
        : [];

    console.log("Setting tagIds:", tagIds);

    setProduct({
      _id: product._id,
      name: product.name,
      description: product.description,
      category: product.category._id,
      price: product.price,
      images: product.images,
      tagIds: tagIds,
    });

    setSelectedTags(new Set(tagIds));

    setValue(product.category._id);

    const existingImages = product.images.map((image, index) => ({
      uid: `existing-${index}`,
      name: `image-${index}.jpg`,
      status: "done",
      url: image,
      isExisting: true,
    }));
    setFileList(existingImages);

    onOpen();
  };

  const updateProduct = async () => {
    try {
      setLoadingBtn(true);
      const formData = new FormData();
      formData.append("name", product.name);
      formData.append("categoryId", product.category);
      formData.append("description", product.description);
      formData.append("price", product.price);

      const tagIds = product.tagIds || [];
      if (tagIds.length > 0) {
        console.log("Adding tagIds to update form:", tagIds);
        formData.append("tagIds", JSON.stringify(tagIds));
      }

      const newFiles = [];
      const existingUrls = [];

      fileList.forEach((file) => {
        if (file.originFileObj) {
          newFiles.push(file);
        } else if (file.url) {
          existingUrls.push(file.url);
        }
      });

      newFiles.forEach((file) => {
        formData.append("newImages", file.originFileObj);
      });

      formData.append("existingImages", JSON.stringify(existingUrls));

      console.log("Original product images:", product.images);
      console.log("Current fileList:", fileList);
      console.log("New files to upload:", newFiles);
      console.log("Existing URLs to keep:", existingUrls);

      console.log("FormData content for update:");
      formData.forEach((value, key) => {
        console.log(
          `${key}: ${value instanceof File ? `File: ${value.name}` : value}`
        );
      });

      const response = await axios.put(
        `/api/products/${product._id}`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      console.log("Product updated successfully:", response.data);

      if (Array.isArray(response.data)) {
        setProducts((prevProducts) =>
          prevProducts.map((p) =>
            p._id === product._id ? response.data[0] : p
          )
        );
      } else {
        setProducts((prevProducts) =>
          prevProducts.map((p) => (p._id === product._id ? response.data : p))
        );
      }

      onOpenChange(false);
      setProduct({
        name: "",
        description: "",
        category: "",
        price: "",
        images: [],
        tagIds: [],
      });
      setFileList([]);
      setValue("");
      setSelectedTags(new Set([]));
      setLoadingBtn(false);

      addToast({
        title: "Update product",
        description: "Product updated successfully",
        color: "success",
        timeout: 2000,
      });
    } catch (error) {
      setLoadingBtn(false);
      console.error("Error updating product:", error);
      addToast({
        title: "Update product",
        description: "Failed to update product",
        color: "danger",
        timeout: 2000,
      });
    }
  };

  const handleSubmit = async () => {
    console.log("Submit with tagIds:", product.tagIds);
    if (action === "Update") {
      await updateProduct();
    } else {
      await handleAddProduct();
    }
  };

  const handleVariationClick = (product) => {
    setSelectedProductForVariation(product);
    setVariations(product.variations || []);
    onVariationOpen();
  };

  const handleVariationInputChange = (e) => {
    const { name, value } = e.target;
    setNewVariation({ ...newVariation, [name]: value });
  };

  const addVariation = async () => {
    if (
      !newVariation.color ||
      !newVariation.size ||
      !newVariation.stockQuantity
    ) {
      addToast({
        title: "Validation Error",
        description: "All fields are required",
        color: "danger",
        timeout: 2000,
      });
      return;
    }

    setLoadingBtn(true);
    try {
      const variationToAdd = {
        ...newVariation,
        productId: selectedProductForVariation._id,
        stockQuantity: parseInt(newVariation.stockQuantity),
      };

      const response = await axios.post(`/api/variations`, variationToAdd);

      const updatedVariations = [...variations, response.data];
      setVariations(updatedVariations);

      setProducts(
        products.map((p) => {
          if (p._id === selectedProductForVariation._id) {
            return { ...p, variations: updatedVariations };
          }
          return p;
        })
      );

      setSelectedProductForVariation({
        ...selectedProductForVariation,
        variations: updatedVariations,
      });

      setNewVariation({
        color: "",
        size: "",
        stockQuantity: "",
      });

      addToast({
        title: "Success",
        description: "Variation added successfully",
        color: "success",
        timeout: 2000,
      });
    } catch (error) {
      console.error("Error adding variation:", error);
      addToast({
        title: "Error",
        description: "Failed to add variation",
        color: "danger",
        timeout: 2000,
      });
    } finally {
      setLoadingBtn(false);
    }
  };

  const updateVariation = async () => {
    if (
      !newVariation.color ||
      !newVariation.size ||
      !newVariation.stockQuantity
    ) {
      addToast({
        title: "Validation Error",
        description: "All fields are required",
        color: "danger",
        timeout: 2000,
      });
      return;
    }

    setLoadingBtn(true);
    try {
      const variationToUpdate = {
        ...newVariation,
        productId: selectedProductForVariation._id,
        stockQuantity: parseInt(newVariation.stockQuantity),
      };

      const response = await axios.put(
        `/api/variations/${editingVariationId}`,
        variationToUpdate
      );

      const updatedVariations = variations.map((v) =>
        v._id === editingVariationId ? response.data : v
      );
      setVariations(updatedVariations);

      setProducts(
        products.map((p) => {
          if (p._id === selectedProductForVariation._id) {
            return { ...p, variations: updatedVariations };
          }
          return p;
        })
      );

      setSelectedProductForVariation({
        ...selectedProductForVariation,
        variations: updatedVariations,
      });

      setNewVariation({
        color: "",
        size: "",
        stockQuantity: "",
      });
      setEditingVariationId(null);

      addToast({
        title: "Success",
        description: "Variation updated successfully",
        color: "success",
        timeout: 2000,
      });
    } catch (error) {
      console.error("Error updating variation:", error);
      addToast({
        title: "Error",
        description: "Failed to update variation",
        color: "danger",
        timeout: 2000,
      });
    } finally {
      setLoadingBtn(false);
    }
  };

  const deleteVariation = async (variationId) => {
    setLoadingBtn(true);
    try {
      await axios.delete(`/api/variations/${variationId}`);

      const updatedVariations = variations.filter((v) => v._id !== variationId);
      setVariations(updatedVariations);

      setProducts(
        products.map((p) => {
          if (p._id === selectedProductForVariation._id) {
            return { ...p, variations: updatedVariations };
          }
          return p;
        })
      );

      setSelectedProductForVariation({
        ...selectedProductForVariation,
        variations: updatedVariations,
      });

      addToast({
        title: "Success",
        description: "Variation deleted successfully",
        color: "success",
        timeout: 2000,
      });
    } catch (error) {
      console.error("Error deleting variation:", error);
      addToast({
        title: "Error",
        description: "Failed to delete variation",
        color: "danger",
        timeout: 2000,
      });
    } finally {
      setLoadingBtn(false);
    }
  };

  const startEditVariation = (variation) => {
    setNewVariation({
      color: variation.color,
      size: variation.size,
      stockQuantity: variation.stockQuantity.toString(),
    });
    setEditingVariationId(variation._id);
  };

  const cancelEdit = () => {
    setNewVariation({
      color: "",
      size: "",
      stockQuantity: "",
    });
    setEditingVariationId(null);
  };

  const handleVariationSubmit = () => {
    if (editingVariationId) {
      updateVariation();
    } else {
      addVariation();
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
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <Input
                  type="text"
                  placeholder="Type to search..."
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
                  placeholder="All categories"
                  value={categoryFilter}
                  onChange={handleCategoryFilterChange}
                  variant="bordered"
                  selectedKeys={categoryFilter ? [categoryFilter] : []}
                >
                  <SelectItem key="" value="">
                    All categories
                  </SelectItem>
                  {animals.map((category) => (
                    <SelectItem key={category.key} value={category.key}>
                      {category.label}
                    </SelectItem>
                  ))}
                </Select>
              </div>

              <div>
                <Select
                  placeholder="Filter by tag"
                  value={tagFilter}
                  onChange={handleTagFilterChange}
                  variant="bordered"
                  selectedKeys={tagFilter ? [tagFilter] : []}
                >
                  <SelectItem key="" value="">
                    All tags
                  </SelectItem>
                  {tagList.map((tag) => (
                    <SelectItem key={tag.key} value={tag.key}>
                      {tag.label}
                    </SelectItem>
                  ))}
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
              Showing {filteredProducts.length} of {products.length} products
            </div>
          </div>

          <div className="flex-grow overflow-hidden">
            <div className="h-[calc(100vh-180px)] overflow-auto scrollbar-hide">
              <table className="table w-full text-gray-900 table-pin-rows table-pin-cols">
                <thead className="sticky top-0 bg-white z-10">
                  <tr className="text-gray-900 text-2xl">
                    <th className="w-[5%] text-center">#</th>
                    <th className="w-[15%] text-center">Name</th>
                    <th className="w-[15%] text-center">Category</th>
                    <th className="w-[10%] text-center">Price</th>
                    <th className="w-[20%] text-center">Image</th>
                    <th className="w-[15%] text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((product, index) => (
                    <tr key={product._id}>
                      <th className="text-center">{index + 1}</th>
                      <td className="text-center">
                        <div className="flex justify-center items-center">
                          {product.name}
                        </div>
                      </td>
                      <td className="text-center">
                        <div className="flex justify-center items-center">
                          {product.category.name}
                        </div>
                      </td>
                      <td className="text-center">{product.price}</td>
                      <td className="text-center">
                        <img
                          src={`${product.images[0]}`}
                          className="w-36 mx-auto"
                          alt=""
                        />
                      </td>
                      <td className="text-center">
                        <div className="flex space-x-2 items-center justify-center">
                          <Tooltip content="Edit Product" color="foreground">
                            <ArrowUpTrayIcon
                              className="w-6 cursor-pointer"
                              onClick={() => handleEditClick(product)}
                            />
                          </Tooltip>

                          <Tooltip
                            content="Manage Variations"
                            color="foreground"
                          >
                            <RectangleStackIcon
                              className="w-6 cursor-pointer"
                              onClick={() => handleVariationClick(product)}
                            />
                          </Tooltip>

                          <Tooltip content="Delete Product" color="foreground">
                            <TrashIcon
                              className="w-6 cursor-pointer"
                              onClick={() => setDeleteProductId(product._id)}
                            />
                          </Tooltip>

                          {deleteProductId === product._id && (
                            <Popover
                              isOpen={true}
                              onOpenChange={(open) =>
                                !open && setDeleteProductId(null)
                              }
                            >
                              <PopoverContent>
                                <div className="px-1 py-2">
                                  <h3 className="font-semibold text-sm">
                                    Are you sure you want to delete this
                                    product?
                                  </h3>
                                  <div className="mt-2 flex gap-2">
                                    <Button
                                      className="bg-gray-900 text-white font-normal"
                                      onPress={() => deleteProduct(product._id)}
                                      isLoading={
                                        loadingbtn &&
                                        deleteProductId === product._id
                                      }
                                    >
                                      Oke
                                    </Button>
                                    <Button
                                      className="bg-gray-300 text-black font-normal"
                                      onPress={() => setDeleteProductId(null)}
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

              {filteredProducts.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  No products found matching your search criteria.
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
                  setProduct({
                    name: "",
                    description: "",
                    category: "",
                    price: "",
                    images: [],
                    tagIds: [],
                  });
                  setFileList([]);
                  setValue("");
                  onOpen();
                }}
              >
                Add new product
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
              onOpenChange={(open) => {
                if (!open) {
                  setSelectedTags(new Set([]));
                }
                if (previewOpen && open === false) {
                  return;
                }
                onOpenChange(open);
              }}
              isDismissable={!previewOpen}
              size="5xl"
            >
              <ModalContent>
                {(onClose) => (
                  <>
                    <ModalHeader className="flex flex-col gap-1">
                      {action === "Update"
                        ? "Update Product"
                        : "Add New Product"}
                    </ModalHeader>
                    <ModalBody>
                      <Input
                        label="Name"
                        type="text"
                        variant="bordered"
                        name="name"
                        value={product.name}
                        onChange={handleInputChange}
                      />
                      <Input
                        label="Description"
                        type="text"
                        variant="bordered"
                        name="description"
                        value={product.description}
                        onChange={handleInputChange}
                      />
                      <div className="flex w-full max-w-xs flex-col gap-2">
                        <Select
                          className="max-w-3xl"
                          label="Categories"
                          placeholder="Select category"
                          selectedKeys={[value]}
                          variant="bordered"
                          onChange={handleSelectionChange}
                        >
                          {animals.map((animal) => (
                            <SelectItem key={animal.key}>
                              {animal.label}
                            </SelectItem>
                          ))}
                        </Select>
                      </div>

                      <div className="flex w-full flex-col gap-2">
                        <Select
                          label="Tags"
                          placeholder="Select tags"
                          selectionMode="multiple"
                          selectedKeys={selectedTags}
                          className="max-w-full"
                          variant="bordered"
                          onSelectionChange={handleTagChange}
                        >
                          {tagList.map((tag) => (
                            <SelectItem key={tag.key}>{tag.label}</SelectItem>
                          ))}
                        </Select>
                      </div>

                      <Input
                        label="Price"
                        type="text"
                        variant="bordered"
                        name="price"
                        value={product.price}
                        onChange={handleInputChange}
                      />
                      <>
                        <Upload
                          listType="picture-card"
                          fileList={fileList}
                          onPreview={handlePreview}
                          onChange={handleChange}
                          onRemove={handleRemove}
                          multiple
                          beforeUpload={beforeUpload}
                          customRequest={({ onSuccess }) => onSuccess("ok")}
                          itemRender={(originNode, file) => (
                            <div className="relative">
                              {originNode}
                              <div className="absolute top-0 right-0 bg-black/50 text-white px-2 rounded-bl">
                                {fileList.findIndex((f) => f.uid === file.uid) +
                                  1}
                              </div>
                            </div>
                          )}
                          maxCount={20}
                          accept="image/*"
                        >
                          {fileList.length >= 20 ? null : uploadButton}
                        </Upload>
                        {previewImage && (
                          <Image
                            wrapperStyle={{ display: "none" }}
                            preview={{
                              visible: previewOpen,
                              onVisibleChange: (visible) =>
                                setPreviewOpen(visible),
                              afterOpenChange: (visible) =>
                                !visible && setPreviewImage(""),
                            }}
                            src={previewImage}
                          />
                        )}
                      </>
                    </ModalBody>
                    <ModalFooter>
                      <Button
                        color="danger"
                        className="font-medium"
                        variant="light"
                        onPress={onClose}
                      >
                        Close
                      </Button>
                      <Button
                        color="primary"
                        className="bg-gray-900 text-white font-medium"
                        onPress={handleSubmit}
                        isLoading={loadingbtn}
                      >
                        {action === "Update" ? "Update" : "Add"}
                      </Button>
                    </ModalFooter>
                  </>
                )}
              </ModalContent>
            </Modal>
          </>

          <>
            <Modal
              backdrop="opaque"
              classNames={{
                backdrop:
                  "bg-gradient-to-t from-zinc-900 to-zinc-900/10 backdrop-opacity-20",
              }}
              isOpen={isVariationOpen}
              onOpenChange={onVariationOpenChange}
              size="3xl"
            >
              <ModalContent>
                {(onClose) => (
                  <>
                    <ModalHeader className="flex flex-col gap-1">
                      {selectedProductForVariation && (
                        <span>
                          Variations for {selectedProductForVariation.name}
                        </span>
                      )}
                    </ModalHeader>
                    <ModalBody>
                      <div className="bg-gray-50 p-4 rounded-lg mb-4">
                        <h3 className="text-lg font-medium mb-3">
                          {editingVariationId
                            ? "Edit Variation"
                            : "Add New Variation"}
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <Input
                            label="Color"
                            type="text"
                            variant="bordered"
                            name="color"
                            value={newVariation.color}
                            onChange={handleVariationInputChange}
                            placeholder="e.g. Red, Blue, Black"
                          />
                          <Input
                            label="Size"
                            type="text"
                            variant="bordered"
                            name="size"
                            value={newVariation.size}
                            onChange={handleVariationInputChange}
                            placeholder="e.g. S, M, L, XL"
                          />
                          <Input
                            label="Stock Quantity"
                            type="number"
                            variant="bordered"
                            name="stockQuantity"
                            value={newVariation.stockQuantity}
                            onChange={handleVariationInputChange}
                            placeholder="e.g. 10"
                          />
                        </div>
                        <div className="flex justify-end mt-4 gap-2">
                          {editingVariationId && (
                            <Button
                              color="default"
                              variant="light"
                              onPress={cancelEdit}
                            >
                              Cancel
                            </Button>
                          )}
                          <Button
                            color="primary"
                            className="bg-gray-900 text-white"
                            onPress={handleVariationSubmit}
                            isLoading={loadingbtn}
                          >
                            {editingVariationId ? "Update" : "Add"}
                          </Button>
                        </div>
                      </div>

                      <div className="overflow-auto max-h-[300px] scrollbar-hide">
                        {variations && variations.length > 0 ? (
                          <table className="table w-full text-gray-900">
                            <thead className="sticky top-0 bg-white z-10">
                              <tr className="text-gray-900">
                                <th>#</th>
                                <th>Color</th>
                                <th>Size</th>
                                <th>Stock</th>
                                <th className="text-center">Actions</th>
                              </tr>
                            </thead>
                            <tbody>
                              {variations.map((variation, index) => (
                                <tr key={variation._id}>
                                  <th>{index + 1}</th>
                                  <td>{variation.color}</td>
                                  <td>{variation.size}</td>
                                  <td>{variation.stockQuantity}</td>
                                  <td className="">
                                    <div className="flex space-x-2 items-center justify-center">
                                      <Tooltip
                                        content="Edit Variation"
                                        color="foreground"
                                      >
                                        <ArrowUpTrayIcon
                                          className="w-5 cursor-pointer"
                                          onClick={() =>
                                            startEditVariation(variation)
                                          }
                                        />
                                      </Tooltip>

                                      <Tooltip
                                        content="Delete Variation"
                                        color="foreground"
                                      >
                                        <TrashIcon
                                          className="w-5 cursor-pointer"
                                          onClick={() =>
                                            deleteVariation(variation._id)
                                          }
                                        />
                                      </Tooltip>
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        ) : (
                          <div className="text-center py-4 text-gray-500">
                            No variations found for this product. Add one above.
                          </div>
                        )}
                      </div>
                    </ModalBody>
                    <ModalFooter>
                      <Button
                        color="danger"
                        className="font-medium"
                        variant="light"
                        onPress={onClose}
                      >
                        Close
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
