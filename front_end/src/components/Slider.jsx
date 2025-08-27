import React from "react";

const Slider = ({ width, height, quantity, images, reverse = false }) => {
  // Định nghĩa CSS variables
  const sliderStyle = {
    "--width": `${width}px`,
    "--height": `${height}px`,
    "--quantity": quantity,
  };

  return (
    <div
      className="slider w-full overflow-hidden"
      style={sliderStyle}
      data-reverse={reverse}
    >
      <div
        className="list flex w-full relative"
        style={{ minWidth: `calc(${width}px * ${quantity})` }}
      >
        {images.map((img, index) => (
          <div
            key={index}
            className="item absolute left-[100%]"
            style={{
              width: `${width}px`,
              height: `${height}px`,
              animation: reverse
                ? "reversePlay 10s linear infinite"
                : "autoRun 10s linear infinite",
              animationDelay: `calc((10s / ${quantity}) * ${index} - 10s)`,
            }}
          >
            <img
              src={img}
              alt={`Slide ${index + 1}`}
              className="w-full h-full object-cover"
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default Slider;
