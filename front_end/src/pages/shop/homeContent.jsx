import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Mousewheel } from "swiper/modules";
import "swiper/css";
import "swiper/css/autoplay";
import "swiper/css/mousewheel";
import "@fancyapps/ui/dist/fancybox/fancybox.css";
import { Tooltip, Button, Pagination, Spinner } from "@heroui/react";
import { useEffect, useState, useRef } from "react";
import { useProducts } from "@/context/ProductsContext";
import { Link } from "react-router-dom";
import Slider from "@/components/Slider";

const formatPrice = (price) => {
  return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "₫";
};

export const HomeContent = () => {
  const slider1Images = [
    "https://res.cloudinary.com/dfxxebo6t/image/upload/v1742466671/products/t2hahun2ipqylemq0cmh.png",
    "https://res.cloudinary.com/dfxxebo6t/image/upload/v1742466671/products/cozxaemdeskwhbzgwtvn.png",
    "https://res.cloudinary.com/dfxxebo6t/image/upload/v1742466671/products/v6rsz43edj1dw3dxfjbc.png",
    "https://res.cloudinary.com/dfxxebo6t/image/upload/v1742466672/products/pl2m0di1qerxwu35f2de.png",
    "https://res.cloudinary.com/dfxxebo6t/image/upload/v1742466672/products/nevefad3gwfnatruvzz0.png",
    "https://res.cloudinary.com/dfxxebo6t/image/upload/v1742466672/products/xeburzeax80tueutuhfx.png",
    "https://res.cloudinary.com/dfxxebo6t/image/upload/v1742466672/products/v0qsyfmp204dij1vnlzl.png",
    "https://res.cloudinary.com/dfxxebo6t/image/upload/v1742466672/products/rn96ubuk3f79ttcam4zd.png",
    "https://res.cloudinary.com/dfxxebo6t/image/upload/v1742466672/products/v9hdzyg4x1oo7x1p3vtk.png",
    "https://res.cloudinary.com/dfxxebo6t/image/upload/v1742466672/products/bjrkfhdqownslgruhg6t.png",
  ];

  const [Allproduct, setAllProducts] = useState([]);
  const { products, loading } = useProducts();
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 16;

  const allProductsRef = useRef(null);

  const isFirstRender = useRef(true);

  useEffect(() => {
    setAllProducts(products);
  }, [products]);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    if (allProductsRef.current) {
      allProductsRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [currentPage]);

  const totalPages = Math.ceil(Allproduct.length / itemsPerPage);
  const displayedProducts = Allproduct.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  console.log("Allproduct", Allproduct);

  return (
    <div>
      <Swiper
        modules={[Autoplay, Mousewheel]}
        autoplay={{ delay: 2500, disableOnInteraction: false }}
        loop={true}
        slidesPerView={1}
        spaceBetween={10}
        className="w-100vh"
      >
        <SwiperSlide className="w-100vh">
          <img
            src="https://res.cloudinary.com/dfxxebo6t/image/upload/v1742482086/products/grycrhcernwdnbodr177.jpg"
            alt="Image 1"
            className="w-100vh"
          />
        </SwiperSlide>
        <SwiperSlide>
          <img
            src="https://res.cloudinary.com/dfxxebo6t/image/upload/v1742482086/products/y9rhfgrcsx9ubpdvfcsv.jpg"
            alt="Image 2"
            className="w-100vh"
          />
        </SwiperSlide>
        <SwiperSlide>
          <img
            src="https://res.cloudinary.com/dfxxebo6t/image/upload/v1742482085/products/rrpaq9p7pyde4flsgfja.webp"
            alt="Image 3"
            className="w-100vh"
          />
        </SwiperSlide>
        <SwiperSlide>
          <img
            src="https://res.cloudinary.com/dfxxebo6t/image/upload/v1742482085/products/x3ntgkhzw9gj8dxvdgx2.webp"
            alt="Image 4"
            className="w-100vh"
          />
        </SwiperSlide>
      </Swiper>

      <div className="bg-white border-y-1 mt-5 border-gray-900">
        <main className="w-100vh mx-auto">
          <div className="my-7">
            <Slider
              width={200}
              height={50}
              quantity={slider1Images.length}
              images={slider1Images}
            />
          </div>
        </main>
      </div>

      <h1
        ref={allProductsRef}
        className="text-center text-5xl font-bold mt-10 mb-7 font-serif"
      >
        All Products
      </h1>

      {loading ? (
        <div className="flex justify-center items-center h-screen">
          <Spinner />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-4 gap-4 mx-48">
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

          {Allproduct.length > itemsPerPage && (
            <div className="flex justify-center my-5 mt-14">
              <Pagination
                initialPage={currentPage}
                total={totalPages}
                onChange={setCurrentPage}
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-4 px-48 mb-20 mt-16">
            <div className="flex flex-col gap-4">
              <Link to="/shop?tag=67dab2b075404db549a6de37">
                <div className="relative group w-full aspect-[3/4]">
                  {/* Ảnh mặc định */}
                  <img
                    src="https://res.cloudinary.com/dfxxebo6t/image/upload/v1741353346/products/lcqitb99ezg2tz8cq6gy.webp"
                    alt=""
                    className="absolute w-full h-full object-contain transition-opacity duration-300 group-hover:opacity-0"
                  />
                  <img
                    src="https://res.cloudinary.com/dfxxebo6t/image/upload/v1741353345/products/ovqyughvdnqo6adcx9xf.webp"
                    alt=""
                    className="absolute w-full h-full object-contain transition-opacity duration-300 opacity-0 group-hover:opacity-100"
                  />
                  <Link to="/shop?tag=67dab2b075404db549a6de37">
                    <button className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-black text-white px-4 py-2 opacity-0 group-hover:opacity-100 transition-opacity font-semibold duration-300">
                      NEW ARRIVAL
                    </button>
                  </Link>
                </div>
              </Link>
            </div>
            <div className="flex flex-col gap-4">
              <Link to="/shop?tag=67dab2c175404db549a6de39">
                <div className="relative group w-full aspect-[3/4]">
                  <img
                    src="https://res.cloudinary.com/dfxxebo6t/image/upload/v1741354912/products/zhkceslu1hrg7xzyeukt.webp"
                    alt=""
                    className="absolute w-full h-full object-contain transition-opacity duration-300 group-hover:opacity-0"
                  />
                  <img
                    src="https://res.cloudinary.com/dfxxebo6t/image/upload/v1742578378/products/ykxesgi3aixfl4hdmfu6.webp"
                    alt=""
                    className="absolute w-full h-full object-contain transition-opacity duration-300 opacity-0 group-hover:opacity-100"
                  />
                  <Link to="/shop?tag=67dab2c175404db549a6de39">
                    <button className="absolute font-semibold top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-black text-white px-4 py-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      BEST SALE
                    </button>
                  </Link>
                </div>
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
