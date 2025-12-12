import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchReviews, createReviewAsync } from '../../store/reviewsSlice';
import toast from 'react-hot-toast';

export function ReviewsSection({ bookId }) {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.user.user);
  const { items: reviews, loading } = useSelector((state) => state.reviews);
  const [showForm, setShowForm] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (bookId) {
      dispatch(fetchReviews(bookId));
    }
  }, [bookId, dispatch]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!user) {
      toast.error('Увійдіть щоб залишити відгук');
      return;
    }

    if (!comment.trim()) {
      toast.error('Будь ласка, напишіть коментар');
      return;
    }

    setSubmitting(true);
    try {
      await dispatch(createReviewAsync({
        book: bookId,
        rating,
        comment: comment.trim()
      })).unwrap();
      
      toast.success('Відгук додано!');
      setComment('');
      setRating(5);
      setShowForm(false);
    } catch (error) {
      if (error.non_field_errors) {
        toast.error('Ви вже залишили відгук на цю книгу');
      } else if (error.rating) {
        toast.error(error.rating[0]);
      } else {
        toast.error('Помилка при додаванні відгуку');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const averageRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : 0;

  return (
    <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-lg shadow-md p-6 mt-8 border border-amber-200">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">
            Відгуки
          </h2>
          {reviews.length > 0 && (
            <div className="flex items-center gap-2 mt-2">
              <div className="flex text-xl">
                {[1, 2, 3, 4, 5].map((star) => (
                  <span
                    key={star}
                    className={star <= Math.round(averageRating) ? 'text-amber-500' : 'text-gray-300'}
                  >
                    ★
                  </span>
                ))}
              </div>
              <span className="text-gray-600 font-medium">
                {averageRating} ({reviews.length} {reviews.length === 1 ? 'відгук' : 'відгуків'})
              </span>
            </div>
          )}
        </div>
        {user && !showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="px-4 py-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white rounded-lg transition shadow-md"
          >
            Написати відгук
          </button>
        )}
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-6 p-4 bg-white rounded-lg shadow-sm border border-amber-200">
          <h3 className="font-bold mb-3 text-orange-700">Ваш відгук</h3>
          
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">Оцінка:</label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="text-4xl focus:outline-none transition-transform hover:scale-110"
                >
                  <span className={star <= rating ? 'text-amber-500' : 'text-gray-300'}>
                    ★
                  </span>
                </button>
              ))}
              <span className="ml-2 text-xl font-bold text-orange-600 self-center">
                {rating}/5
              </span>
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">Коментар:</label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full border-2 border-amber-200 rounded-lg px-3 py-2 focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-200"
              rows="4"
              placeholder="Поділіться враженнями про книгу..."
              required
            />
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white rounded-lg transition shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? 'Відправка...' : 'Опублікувати'}
            </button>
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setComment('');
                setRating(5);
              }}
              className="px-4 py-2 bg-gray-300 hover:bg-gray-400 text-gray-800 rounded-lg transition"
            >
              Скасувати
            </button>
          </div>
        </form>
      )}

      {loading && reviews.length === 0 ? (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500 mx-auto"></div>
        </div>
      ) : reviews.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">💬</div>
          <p className="text-gray-500 text-lg">Поки що немає відгуків. Будьте першим!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <div key={review.id} className="bg-white rounded-lg p-4 shadow-sm border border-amber-100">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <div className="w-10 h-10 bg-gradient-to-br from-orange-400 to-amber-500 rounded-full flex items-center justify-center text-white font-bold">
                      {review.user_name?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <div>
                      <p className="font-bold text-gray-800">{review.user_name}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(review.created_at).toLocaleDateString('uk-UA', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <span
                      key={star}
                      className={`text-lg ${star <= review.rating ? 'text-amber-500' : 'text-gray-300'}`}
                    >
                      ★
                    </span>
                  ))}
                </div>
              </div>
              <p className="text-gray-700 leading-relaxed">{review.comment}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
