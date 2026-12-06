const modules = import.meta.glob('./*.{png,jpg,jpeg,webp}', {
  eager: true,
  import: 'default',
});

const getAsset = (baseName) => {
  const match = Object.keys(modules).find(
    (key) => key.replace(/^\.\/|\.[^.]+$/g, '').toLowerCase() === baseName.toLowerCase()
  );
  return match ? modules[match] : '';
};

export const assets = {
  logo: getAsset('logo'),
  basket_icon: getAsset('basket_icon'),
  header_img: getAsset('header_img'),
  search_icon: getAsset('search_icon'),
  rating_starts: getAsset('rating_starts'),
  add_icon_green: getAsset('add_icon_green'),
  add_icon_white: getAsset('add_icon_white'),
  remove_icon_red: getAsset('remove_icon_red'),
  app_store: getAsset('app_store'),
  play_store: getAsset('play_store'),
  linkedin_icon: getAsset('linkedin_icon'),
  facebook_icon: getAsset('facebook_icon'),
  twitter_icon: getAsset('twitter_icon'),
  cross_icon: getAsset('cross_icon'),
  selector_icon: getAsset('selector_icon'),
  profile_icon: getAsset('profile_icon'),
  logout_icon: getAsset('logout_icon'),
  bag_icon: getAsset('bag_icon'),
  parcel_icon: getAsset('parcel_icon'),
};

export const menu_list = [
  { menu_name: 'Salad', menu_image: getAsset('menu_1') },
  { menu_name: 'Rolls', menu_image: getAsset('menu_2') },
  { menu_name: 'Deserts', menu_image: getAsset('menu_3') },
  { menu_name: 'Sandwich', menu_image: getAsset('menu_4') },
  { menu_name: 'Cake', menu_image: getAsset('menu_5') },
  { menu_name: 'Pure Veg', menu_image: getAsset('rice with veg') },
  { menu_name: 'Pasta', menu_image: getAsset('pasta') },
  { menu_name: 'Noodles', menu_image: getAsset('noodles3') },
];