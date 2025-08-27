import { useUser } from "@/context/UserContext";
import { CheckBadgeIcon } from "@heroicons/react/24/solid";
import React, { useState } from "react";
import { Link } from "react-router-dom";

const SuccessNotification = ({ onClose }) => {
  const { user } = useUser();

  return (
    <div className="flex flex-col min-h-[67vh] ">
      <div className="flex-grow flex items-center justify-center">
        <div className="bg-white rounded-lg p-6 text-center ">
          <div className="text-green-500 mb-4 flex justify-center">
            <CheckBadgeIcon className="h-40 text-center border-spacing-3" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Order Successful</h2>
          <p className="text-gray-600 mb-4">
            Your order has been placed successfully.
          </p>
          <div className="flex justify-center">
            {user ? (
              <div>
                <div>
                  <Link to={`/`}>
                    <button className="bg-black text-white px-4 py-2 rounded">
                      Home Page
                    </button>
                  </Link>
                </div>
              </div>
            ) : (
              <div>
                <Link to={`/`}>
                  <button className="bg-black text-white px-4 py-2 rounded">
                    Home Page
                  </button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SuccessNotification;
