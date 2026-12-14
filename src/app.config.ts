export default defineAppConfig({
  pages: [
    'pages/home/index',
    'pages/mistakes/index',
    'pages/review/index',
    'pages/mine/index',
    'pages/add/index',
    'pages/detail/index'
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#fff8f2',
    navigationBarTitleText: '错题本',
    navigationBarTextStyle: 'black'
  },
  tabBar: {
    color: '#86909c',
    selectedColor: '#ff7a45',
    backgroundColor: '#ffffff',
    borderStyle: 'white',
    list: [
      {
        pagePath: 'pages/home/index',
        text: '首页',
        iconPath: 'assets/tabbar/home.png',
        selectedIconPath: 'assets/tabbar/home-selected.png'
      },
      {
        pagePath: 'pages/mistakes/index',
        text: '错题本',
        iconPath: 'assets/tabbar/book.png',
        selectedIconPath: 'assets/tabbar/book-selected.png'
      },
      {
        pagePath: 'pages/review/index',
        text: '复习',
        iconPath: 'assets/tabbar/review.png',
        selectedIconPath: 'assets/tabbar/review-selected.png'
      },
      {
        pagePath: 'pages/mine/index',
        text: '我的',
        iconPath: 'assets/tabbar/mine.png',
        selectedIconPath: 'assets/tabbar/mine-selected.png'
      }
    ]
  }
})
