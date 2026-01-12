import { useNavigate } from "react-router-dom";

export default function StatusButton() {
  const navigate = useNavigate();

  return (
    <button
      onClick={() => navigate("/status")}
      className="fixed bottom-20 right-4 bg-green-500 text-white px-5 py-3 rounded-full shadow-lg hover:bg-green-600 active:scale-95 transition-all z-50"
    >
      + Status
    </button>
  );
}
