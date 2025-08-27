import { useEffect, useState, useRef } from "react";
import { Fancybox } from "@fancyapps/ui";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Mousewheel, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "@fancyapps/ui/dist/fancybox/fancybox.css";
import { useProducts } from "@/context/ProductsContext";
import {
  addToast,
  Button,
  Spinner,
  Breadcrumbs,
  BreadcrumbItem,
} from "@heroui/react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { useCart } from "@/context/CartContext";

const formatPrice = (price) => {
  return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "₫";
};

export const DetailProduct = () => {
  const { productId } = useParams();
  const { products, loading } = useProducts();
  const [product, setProduct] = useState(null);
  const navigate = useNavigate();

  const [selectedImage, setSelectedImage] = useState("");
  const [displayImages, setDisplayImages] = useState([]);
  const [sizeImage, setSizeImage] = useState("");

  const [otherProducts, setOtherProducts] = useState([]);

  const [selectedColor, setSelectedColor] = useState(null);
  const [selectedSize, setSelectedSize] = useState(null);

  const { pathname } = useLocation();
  const swiperRef = useRef(null);
  const { addToCart } = useCart();

  useEffect(() => {
    return () => {
      Fancybox.destroy();
    };
  }, []);

  useEffect(() => {
    if (!loading && products.length > 0) {
      const foundProduct = products.find((p) => p._id === productId);
      setProduct(foundProduct);

      if (foundProduct?.images?.length > 0) {
        const images = [...foundProduct.images];
        const lastImage = images.pop();
        setSizeImage(lastImage);
        setDisplayImages(images);
        setSelectedImage(images[0] || "");
      }

      const shuffled = [...products].sort(() => 0.5 - Math.random());
      const selectedEight = shuffled
        .filter((p) => p._id !== productId)
        .slice(0, 8);
      setOtherProducts(selectedEight);
    }
  }, [loading, products, productId]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });

    const timer = setTimeout(() => {
      if (swiperRef.current?.swiper) {
        swiperRef.current.swiper.autoplay.start();
      }
    }, 800);

    return () => clearTimeout(timer);
  }, [pathname]);

  useEffect(() => {
    if (product?.variations?.length > 0) {
      const firstInStock = product.variations.find((v) => v.stockQuantity > 0);
      if (firstInStock) {
        setSelectedColor(firstInStock.color);
        setSelectedSize(firstInStock.size);
      } else {
        setSelectedColor(null);
        setSelectedSize(null);
      }
    }
  }, [product]);

  const galleryItems =
    displayImages?.map((img) => ({ src: img, type: "image" })) || [];
  const startIndex = displayImages.indexOf(selectedImage) || 0;
  const openGallery = () => {
    Fancybox.show(galleryItems, { startIndex });
  };

  if (loading || !product) {
    return <div>Loading...</div>;
  }

  const { variations = [] } = product;

  const uniqueColors = [...new Set(variations.map((v) => v.color))];
  const uniqueSizes = [...new Set(variations.map((v) => v.size))];

  const isSizeOutOfStockEveryColor = (size) => {
    return !variations.some((v) => v.size === size && v.stockQuantity > 0);
  };

  const isColorOutOfStockEverySize = (color) => {
    return !variations.some((v) => v.color === color && v.stockQuantity > 0);
  };

  const availableSizes = selectedColor
    ? variations
        .filter((v) => v.color === selectedColor && v.stockQuantity > 0)
        .map((v) => v.size)
    : uniqueSizes;

  const availableColors = selectedSize
    ? variations
        .filter((v) => v.size === selectedSize && v.stockQuantity > 0)
        .map((v) => v.color)
    : uniqueColors;

  const selectedVariation = variations.find(
    (v) => v.color === selectedColor && v.size === selectedSize
  );

  const handleAddToCart = () => {
    if (!selectedVariation) {
      alert("Vui lòng chọn đủ màu và kích thước!");
      return;
    }
    addToCart(product, selectedVariation, 1);
    addToast({
      title: "Success",
      description: "Added to cart",
      color: "foreground",
      timeout: 800,
      position: "bottom-right",
    });
  };

  const handleBuyNow = () => {
    handleAddToCart();
    navigate("/checkout");
  };

  return (
    <div>
      <Breadcrumbs className="container mx-auto px-48 mt-5 ">
        <BreadcrumbItem>
          <Link to="/">Trang chủ</Link>
        </BreadcrumbItem>
        <BreadcrumbItem>
          <Link to="/shop">Sản phẩm</Link>
        </BreadcrumbItem>
        <BreadcrumbItem>{product.name}</BreadcrumbItem>
      </Breadcrumbs>
      <div className="container mx-auto px-48 py-5 grid gap-10 grid-cols-[60%,40%]">
        <div>
          <img
            src={selectedImage}
            alt="Product"
            className="w-full h-auto object-cover border cursor-pointer"
            onClick={openGallery}
          />
          <div className="mt-4">
            <Swiper
              spaceBetween={5}
              slidesPerView={8}
              breakpoints={{
                640: { slidesPerView: 4 },
                768: { slidesPerView: 5 },
                1024: { slidesPerView: 6 },
              }}
            >
              {displayImages.map((image, index) => (
                <SwiperSlide key={index}>
                  <img
                    src={image}
                    alt={`Thumbnail ${index}`}
                    className={`w-16 cursor-pointer border ${
                      selectedImage === image ? "border-black" : ""
                    }`}
                    onClick={() => setSelectedImage(image)}
                  />
                </SwiperSlide>
              ))}
            </Swiper>
          </div>
        </div>

        <div>
          <h1 className="text-2xl font-bold">{product.name}</h1>
          <p className="text-xl text-gray-700">{formatPrice(product.price)}</p>

          <div className="mt-4">
            <h3 className="font-semibold">Kích thước:</h3>
            <div className="flex gap-4 mt-2">
              {uniqueSizes.map((size) => {
                const disabled =
                  !availableSizes.includes(size) ||
                  isSizeOutOfStockEveryColor(size);

                return (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    disabled={disabled}
                    className={`px-4 py-2 border
                      ${
                        selectedSize === size
                          ? "bg-black text-white"
                          : "hover:bg-gray-200"
                      }
                      ${
                        disabled
                          ? "cursor-not-allowed opacity-50"
                          : "cursor-pointer opacity-100"
                      }
                    `}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4">
            <h3 className="font-semibold">Màu sắc:</h3>
            <div className="flex gap-4 mt-2">
              {uniqueColors.map((color) => {
                const disabled =
                  !availableColors.includes(color) ||
                  isColorOutOfStockEverySize(color);

                return (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    disabled={disabled}
                    className={`px-4 py-2 border
                      ${
                        selectedColor === color
                          ? "bg-black text-white"
                          : "hover:bg-gray-200"
                      }
                      ${
                        disabled
                          ? "cursor-not-allowed opacity-50"
                          : "cursor-pointer opacity-100"
                      }
                    `}
                  >
                    {color}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4">
            {selectedVariation ? (
              <p>Số lượng còn lại: {selectedVariation.stockQuantity}</p>
            ) : (
              <p>Vui lòng chọn màu và kích thước.</p>
            )}
          </div>

          <Button
            className="mt-5 w-full bg-black text-white py-3 rounded-none"
            onPress={handleBuyNow}
          >
            MUA NGAY
          </Button>

          <Button
            className="mt-3 w-full border py-3 rounded-none border-black bg-white"
            onPress={handleAddToCart}
          >
            THÊM VÀO GIỎ
          </Button>

          <div className="mt-5">
            <h2 className="">Chi tiết sản phẩm</h2>
            <div>
              {product.description
                .split("•")
                .map((item, index) =>
                  item.trim() ? <p key={index}>• {item.trim()}</p> : null
                )}
            </div>
          </div>

          <div>
            <img src={sizeImage} alt="" />
          </div>
        </div>
      </div>

      <div className="my-10 px-20">
        <h2 className="text-center text-3xl font-bold mb-6">
          CÁC SẢN PHẨM KHÁC
        </h2>
        {otherProducts.length >= 2 ? (
          <Swiper
            ref={swiperRef}
            modules={[Autoplay, Mousewheel, Navigation]}
            autoplay={{
              delay: 2000,
              disableOnInteraction: false,
              pauseOnMouseEnter: false,
            }}
            mousewheel={{ forceToAxis: true }}
            loop={true}
            slidesPerView={4}
            spaceBetween={20}
            breakpoints={{
              640: { slidesPerView: 2 },
              768: { slidesPerView: 3 },
              1024: { slidesPerView: 4 },
            }}
          >
            {otherProducts.map((p) => (
              <SwiperSlide key={p._id}>
                <Link to={`/detail-product/${p._id}`}>
                  <div className="text-center">
                    <img
                      src={p.images[0]}
                      alt={p.name}
                      className="mx-auto mb-2 h-60 object-cover"
                    />
                    <p className="font-bold">{p.name}</p>
                    <p>{formatPrice(p.price)}</p>
                  </div>
                </Link>
              </SwiperSlide>
            ))}
          </Swiper>
        ) : (
          <div className="flex justify-center items-center h-screen">
            <Spinner />
          </div>
        )}
      </div>
    </div>
  );
};
