// Every option and all the letter copy lives here, so this is the file to edit.
import lh1 from '../assets/LH1.jpg'
import lh2 from '../assets/LH2.jpg'
import lh3 from '../assets/LH3.jpg'
import type { ActivityId, DayId, FoodId, Option, PlaceDetails, PlaceId, SubOptionGroup } from '../types/invite'

export const welcomeCopy = {
  eyebrow: 'A little invitation for my favorite person.',
  headline: 'Hey, I have something special for you...',
  subtitle: 'Ready to open your surprise?',
  button: 'Open Your Letter',
}

export const letterCopy = {
  greeting: 'Dear my princess,',
  lines: [
    'Merry Christmas, my love! I hope you are having a warm, cozy Christmas right here by my side.',
    'I love you so much, my little baby,',
    'and for this day, I want us to spend time together.',
  ],
  signOff: 'Tri Hoang Ngoc Minh ♡',
  invitation: 'So… will you let me take you on a little date?',
  button: 'Continue to our little date →',
};


/** To use real photos: drop them in src/assets/ and change the imports above. */
export const memories = [
  { src: lh1, caption: 'Nguyen', alt: 'Memory photo: Nguyen' },
  { src: lh2, caption: 'Linh', alt: 'Memory photo: Linh' },
  { src: lh3, caption: 'Huong', alt: 'Memory photo: Huong' },
]

export const placeOptions: Option<PlaceId>[] = [
  { id: 'coffee', emoji: '☕', label: 'Tiny coffee' },
  { id: 'dinner', emoji: '🍽️', label: 'Dinner' },
  { id: 'movie', emoji: '🎬', label: 'Movie' },
  { id: 'walk', emoji: '🌳', label: 'Walk in the park' },
]

/** The film list, used on a movie date and for a movie after dinner. */
const movieChoice: SubOptionGroup = {
  id: 'film',
  title: 'Which movie?',
  summary: 'Movie',
  type: 'single',
  options: [
    { id: 'doomsday', emoji: '🦸', label: 'Avengers: Doomsday' },
    { id: 'thirdEye', emoji: '👁️', label: 'Con mắt thứ 3' },
    { id: 'hauntedOrder', emoji: '👻', label: 'Đơn hàng ma ám' },
    { id: 'other', emoji: '🎞️', label: 'Other (custom movie)' },
  ],
  note: { label: 'Which movie do you want to see?', placeholder: 'Type any movie…', revealedBy: 'other' },
}

/**
 * Follow-up questions shown under the chosen place. A group is optional unless
 * it has `required: true`. A place only appears if it is also in placeOptions,
 * and a place with no entry here (coffee, walk) has no follow-ups.
 */
export const placeDetails: Partial<Record<PlaceId, PlaceDetails>> = {
  dinner: {
    groups: [
      {
        id: 'dishes',
        title: 'Which dishes?',
        summary: 'Dishes',
        type: 'multiple',
        options: [
          { id: 'steak', emoji: '🍜', label: 'Ramen' },
          { id: 'pasta', emoji: '🍗', label: 'Korean fried chicken' },
          { id: 'seafood', emoji: '🌶️', label: 'Spicy noodles' },
          { id: 'hotpot', emoji: '🍲', label: 'BBQ / Hotpot' },
        ],
        note: { label: 'A dish or restaurant in mind?', placeholder: 'I have been craving…' },
      },
      {
        id: 'afterDinner',
        title: 'What do you want to do after dinner?',
        summary: 'After dinner',
        type: 'multiple',
        options: [
          { id: 'lights', emoji: '🎄', label: 'Walk around & talking' },
          { id: 'dessert', emoji: '🍰', label: 'Grab dessert / coffee' },
          { id: 'movie', emoji: '🎥', label: 'Movie' },
          { id: 'homestay', emoji: '🤗', label: 'Me' },
        ],
        note: { label: 'Another idea?', placeholder: 'We could also…' },
        // Picking "movie" opens the film list right under it.
        followUp: {
          optionId: 'movie',
          group: { ...movieChoice, id: 'afterDinnerMovie', summary: 'After-dinner movie' },
        },
      },
    ],
  },
  movie: {
    groups: [
      movieChoice,
    ],
  },
  workshop: {
    groups: [
      {
        id: 'craft',
        title: 'What shall we make?',
        summary: 'Craft',
        type: 'single',
        options: [
          { id: 'pottery', emoji: '🏺', label: 'Pottery / ceramics' },
          { id: 'candle', emoji: '🕯️', label: 'Candle or perfume making' },
          { id: 'cake', emoji: '🍪', label: 'Cake / cookie decorating' },
          { id: 'painting', emoji: '🎨', label: 'Painting / canvas' },
        ],
        note: { label: 'A craft of your own?', placeholder: 'I have always wanted to try…' },
      },
    ],
  },
}

export const foodOptions: Option<FoodId>[] = [
  { id: 'pizza', emoji: '🍖', label: 'BBQ' },
  { id: 'sushi', emoji: '🍜', label: 'Ramen' },
  { id: 'dessert', emoji: '🔥', label: 'Spricy Noodles' },
  { id: 'korean', emoji: '🍗', label: 'Korean Chicken' },
]

export const activityOptions: Option<ActivityId>[] = [
  { id: 'games', emoji: '🎮', label: 'Play games together' },
  { id: 'pictures', emoji: '📸', label: 'Take cute pictures' },
  { id: 'shopping', emoji: '🛍️', label: 'Shopping' },
  { id: 'sunset', emoji: '🌅', label: 'Watch the sunset' },
  { id: 'together', label: 'Just spend time together' },
]

export const dayOptions: Option<DayId>[] = [
  { id: 'saturday', label: 'Saturday' },
  { id: 'sunday', label: 'Sunday' },
  { id: 'other', label: 'Another day' },
]

export const confirmationCopy = {
  headline: 'Yay! Our date is getting closer!',
  thanks: "Thank you for saying yes. I can't wait to see you — I'm already counting the days. 💗",
}
