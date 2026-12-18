// services/reviewService.js
import { userRequest } from '@/utils/userAxiosInstance';

// The customer is authenticated by the HttpOnly cookie session. `token` is no longer used;
// kept for callers.
export const submitReview = async (token, reviewData) => {
  try {
    const response = await userRequest({
      method: 'POST',
      url: '/user/review',
      data: {
        "crnno": reviewData.crnno,
        "comments": reviewData.comments || "",
        "rating": reviewData.rating
      }
    });

    if (!response.ok) {
      const errorData = response.data || {};
      throw new Error(errorData.message || `Failed to submit review: ${response.status}`);
    }

    return response.data;
  } catch (error) {
    console.error('Error submitting review:', error);
    throw error;
  }
};
