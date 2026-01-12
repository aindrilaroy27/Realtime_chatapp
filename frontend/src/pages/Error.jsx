import React from "react";
import { Link } from "react-router-dom";

const Error = () => {
  return (
    <div className="w-full h-screen flex flex-col items-center justify-center bg-gradient-to-r from-blue-900 via-indigo-900 to-purple-900 text-white">
      <div className="text-center">
        <h1 className="text-4xl sm:text-5xl font-bold mb-4 animate__animated animate__fadeIn animate__delay-1s">
          Oops! Something went wrong
        </h1>
        <h2 className="text-2xl sm:text-3xl font-semibold mb-6 opacity-75">
          404 | Bad request
        </h2>
        <Link
          to={"/"}
          className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white text-lg rounded-lg shadow-lg transition duration-300 ease-in-out transform hover:scale-105 hover:shadow-xl"
        >
          Go Back Home
        </Link>
      </div>
    </div>
  );
};

export default Error;
