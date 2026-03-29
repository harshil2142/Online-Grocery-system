import { HiOutlineExclamationCircle } from 'react-icons/hi';

const ErrorMessage = ({ message = 'Something went wrong', onRetry }) => {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4">
      <HiOutlineExclamationCircle className="w-16 h-16 text-red-400 mb-4" />
      <p className="text-gray-600 text-lg mb-4 text-center">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn-primary">
          Try Again
        </button>
      )}
    </div>
  );
};

export default ErrorMessage;
