export default function PageContainer({ children, className = "" }) {
  return (
    <div className="h-[calc(100vh-68px)] bg-gray-50 ">
      <div className={`w-full h-full ${className}`}>{children}</div>
    </div>
  );
}
