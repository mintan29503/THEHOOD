import {
  Tooltip,
  Button,
  Pagination,
  Select,
  SelectItem,
  Spinner,
} from "@heroui/react";
import { useEffect, useState, useRef } from "react";
import { useProducts } from "@/context/ProductsContext";
import { Link, useSearchParams } from "react-router-dom";
import axios from "@/utils/axios.customize";

const formatPrice = (price) => {
  return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "₫";
};
export const HomeShop = () => {
  const [allProducts, setAllProducts] = useState([]);
  const { products, loading } = useProducts();
  const [searchParams] = useSearchParams();
  const searchTerm = searchParams.get("search") || "";
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 16;

  const [categoryFilter, setCategoryFilter] = useState("");
  const [priceFilter, setPriceFilter] = useState("");
  const [sizeFilter, setSizeFilter] = useState("");
  const [colorFilter, setColorFilter] = useState("");
  const [sortOption, setSortOption] = useState("");
  const [tagFilter, setTagFilter] = useState([]);

  const [uniqueSizes, setUniqueSizes] = useState([]);
  const [uniqueColors, setUniqueColors] = useState([]);
  const [categories, setCategories] = useState([]);
  const [priceRanges] = useState([
    { label: "Tất cả", value: "" },
    { label: "Dưới 500k", value: "0-500000" },
    { label: "500k - 1000k", value: "500000-1000000" },
    { label: "Trên 1000k", value: "1000000-999999999" },
  ]);
  const [tagList, setTagList] = useState([]);

  const allProductsRef = useRef(null);

  useEffect(() => {
    if (products.length > 0) {
      const sizes = new Set();
      const colors = new Set();
      const uniqueCategories = new Map();

      products.forEach((product) => {
        if (product.category) {
          uniqueCategories.set(product.category._id, {
            id: product.category._id,
            name: product.category.name,
          });
        }

        if (product.variations && product.variations.length > 0) {
          product.variations.forEach((variation) => {
            if (variation.size) sizes.add(variation.size);
            if (variation.color) colors.add(variation.color);
          });
        }
      });

      setUniqueSizes(Array.from(sizes));
      setUniqueColors(Array.from(colors));
      setCategories(Array.from(uniqueCategories.values()));
    }
  }, [products]);

  useEffect(() => {
    const tag = searchParams.get("tag");
    if (tag) {
      setTagFilter([tag]);
    }
  }, [searchParams]);

  useEffect(() => {
    if (!products.length) return;

    let filteredProducts = [...products];

    if (searchTerm && searchTerm.trim() !== "") {
      filteredProducts = filteredProducts.filter((product) =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (categoryFilter) {
      filteredProducts = filteredProducts.filter(
        (product) => product.category?._id === categoryFilter
      );
    }

    if (priceFilter) {
      const [minPrice, maxPrice] = priceFilter.split("-").map(Number);
      filteredProducts = filteredProducts.filter((product) => {
        const price = parseFloat(product.price);
        return price >= minPrice && price <= maxPrice;
      });
    }

    if (sizeFilter) {
      filteredProducts = filteredProducts.filter(
        (product) =>
          product.variations &&
          product.variations.some((v) => v.size === sizeFilter)
      );
    }

    if (colorFilter) {
      filteredProducts = filteredProducts.filter(
        (product) =>
          product.variations &&
          product.variations.some((v) => v.color === colorFilter)
      );
    }

    if (tagFilter.length > 0) {
      filteredProducts = filteredProducts.filter(
        (product) =>
          product.tags &&
          product.tags.some((tag) => tagFilter.includes(tag._id))
      );
    }

    if (sortOption === "price-asc") {
      filteredProducts.sort(
        (a, b) => parseFloat(a.price) - parseFloat(b.price)
      );
    } else if (sortOption === "price-desc") {
      filteredProducts.sort(
        (a, b) => parseFloat(b.price) - parseFloat(a.price)
      );
    }

    setAllProducts(filteredProducts);
    setCurrentPage(1);

    if (allProductsRef.current) {
      allProductsRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [
    products,
    searchTerm,
    categoryFilter,
    priceFilter,
    sizeFilter,
    colorFilter,
    tagFilter,
    sortOption,
  ]);

  useEffect(() => {
    if (allProductsRef.current) {
      allProductsRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [currentPage]);

  const clearFilters = () => {
    setCategoryFilter("");
    setPriceFilter("");
    setSizeFilter("");
    setColorFilter("");
    setSortOption("");
    setTagFilter([]);
  };

  const totalPages = Math.ceil(allProducts.length / itemsPerPage);
  const displayedProducts = allProducts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  useEffect(() => {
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

    fetchTags();
  }, []);

  return (
    <div>
      <h1 ref={allProductsRef} className="text-center text-3xl font-bold my-6">
        All Products
      </h1>

      <div className="bg-white p-4 mb-6 mx-48 rounded-lg shadow-sm">
        <div className="grid grid-cols-7 gap-4 mb-4">
          <div>
            <Select
              placeholder="Tất cả danh mục"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              variant="bordered"
              selectedKeys={categoryFilter ? [categoryFilter] : []}
            >
              <SelectItem key="" value="">
                Tất cả danh mục
              </SelectItem>
              {categories.map((category) => (
                <SelectItem key={category.id} value={category.id}>
                  {category.name}
                </SelectItem>
              ))}
            </Select>
          </div>

          <div>
            <Select
              placeholder="Sắp xếp theo"
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value)}
              variant="bordered"
              selectedKeys={sortOption ? [sortOption] : []}
            >
              <SelectItem key="" value="">
                Mặc định
              </SelectItem>
              <SelectItem key="price-asc" value="price-asc">
                Giá: Thấp đến cao
              </SelectItem>
              <SelectItem key="price-desc" value="price-desc">
                Giá: Cao đến thấp
              </SelectItem>
            </Select>
          </div>

          <div>
            <Select
              placeholder="Khoảng giá"
              value={priceFilter}
              onChange={(e) => setPriceFilter(e.target.value)}
              variant="bordered"
              selectedKeys={priceFilter ? [priceFilter] : []}
            >
              {priceRanges.map((range) => (
                <SelectItem key={range.value} value={range.value}>
                  {range.label}
                </SelectItem>
              ))}
            </Select>
          </div>

          <div>
            <Select
              placeholder="Kích thước"
              value={sizeFilter}
              onChange={(e) => setSizeFilter(e.target.value)}
              variant="bordered"
              selectedKeys={sizeFilter ? [sizeFilter] : []}
            >
              <SelectItem key="" value="">
                Tất cả kích thước
              </SelectItem>
              {uniqueSizes.map((size) => (
                <SelectItem key={size} value={size}>
                  {size}
                </SelectItem>
              ))}
            </Select>
          </div>

          <div>
            <Select
              placeholder="Màu sắc"
              value={colorFilter}
              onChange={(e) => setColorFilter(e.target.value)}
              variant="bordered"
              selectedKeys={colorFilter ? [colorFilter] : []}
            >
              <SelectItem key="" value="">
                Tất cả màu
              </SelectItem>
              {uniqueColors.map((color) => (
                <SelectItem key={color} value={color}>
                  {color}
                </SelectItem>
              ))}
            </Select>
          </div>

          <div>
            <Select
              placeholder="Chọn tags"
              selectedKeys={new Set(tagFilter)}
              onSelectionChange={(selected) => {
                setTagFilter(Array.from(selected));
              }}
              variant="bordered"
              selectionMode="multiple"
            >
              {tagList.map((tag) => (
                <SelectItem key={tag.key}>{tag.label}</SelectItem>
              ))}
            </Select>
          </div>

          <div className="flex items-end">
            <Button
              color="default"
              variant="flat"
              onClick={clearFilters}
              className="bg-gray-900 text-white font-medium w-full"
            >
              Xóa bộ lọc
            </Button>
          </div>
        </div>

        <div className="text-sm text-gray-500">
          Tìm thấy {allProducts.length} sản phẩm
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-screen">
          <Spinner />
        </div>
      ) : (
        <>
          {displayedProducts.length > 0 ? (
            <div className="grid grid-cols-4 gap-4 px-48">
              {displayedProducts.map((product) => (
                <div key={product._id} className="col-span-1 group">
                  <Link to={`/detail-product/${product._id}`}>
                    <div className="w-full h-full relative">
                      {product.tags && product.tags.length > 0 && (
                        <div className="absolute top-2 left-2 flex gap-2 z-10">
                          {product.tags.map((tag, index) => (
                            <Link to={`/shop?tag=${tag._id}`} key={index}>
                              <span
                                key={index}
                                className="bg-black text-white text-sm px-2 py-1 "
                              >
                                {tag.name}
                              </span>
                            </Link>
                          ))}
                        </div>
                      )}

                      <img src={product.images[0]} alt={product.name} />
                      <Tooltip
                        content={product.name}
                        color="foreground"
                        delay={1500}
                      >
                        <p className="text-center uppercase font-bold truncate w-full py-2 px-5 group-hover:underline">
                          {product.name}
                        </p>
                      </Tooltip>
                      <p className="text-center text-base text-gray-700">
                        {formatPrice(product.price)}
                      </p>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-xl py-10">
              Không tìm thấy sản phẩm phù hợp.
            </p>
          )}

          {/* Phân trang */}
          {allProducts.length > itemsPerPage && (
            <div className="flex justify-center my-5">
              <Pagination
                initialPage={currentPage}
                total={totalPages}
                onChange={setCurrentPage}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
};
