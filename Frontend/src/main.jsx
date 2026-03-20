import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { Toaster } from "sileo";
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import NotFound from './page/NotFound.jsx'
import Login from './component/Auth/Login.jsx'
import Resigner from './component/Auth/Resigner.jsx'
import AdminLayout from './component/UI/Admin/AdminLayout.jsx'
import DashboardHome from './component/Admin/DashboardHome.jsx'
import ProtectedRoute from './component/Auth/ProtectedRoute.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import Profile from './component/Client/Profile.jsx'
import Products from './component/Admin/Products/Products.jsx'
import Categories from './component/Admin/Category/Categories.jsx'
import CreateCategory from './component/Admin/Category/CreateCategory.jsx'
import EditCategory from './component/Admin/Category/EditCategory.jsx'
import CategoryDetails from './component/Admin/Category/CategoryDetails.jsx'
import Users from './component/Admin/Users/Users.jsx'
import UserStatusEdit from './component/Admin/Users/UserStatusEdit.jsx'
import UserDetails from './component/Admin/Users/UserDetails.jsx'
import CreateProduct from './component/Admin/Products/CreateProduct.jsx'
import EditProduct from './component/Admin/Products/EditProduct.jsx'
import ProductDetails from './component/Admin/Products/ProductDetails.jsx'
import OrderIndex from './component/Admin/Oder/OrderIndex.jsx'
import OrderShow from './component/Admin/Oder/OrderShow.jsx'
import ProductReviewIndex from './component/Admin/ProductReview/ProductReviewIndex.jsx'
import ProductReviewShow from './component/Admin/ProductReview/ProductReviewShow.jsx'
import BrandIndex from './component/Admin/Brands/BrandIndex.jsx'
import BrandDetails from './component/Admin/Brands/BrandDetails.jsx'
import AdminChat from './component/Admin/Chat/AdminChat.jsx'
import UpdateProfile from './component/Client/UpdateProfile.jsx';


// Client
import Home from './component/Client/home/Home.jsx'
import ProductsClient from './component/Client/products/ProductsClient.jsx'
import ClientProductDetails from './component/Client/products/ProductDetails.jsx'
import Cart from './component/Client/cart/Cart.jsx'
import Order from './component/Client/order/Order.jsx'



const router = createBrowserRouter([
  { path: '/', element: <App /> },
  { path: '/login', element: <Login /> },
  { path: '/resigner', element: <Resigner /> },

  {
    element: <ProtectedRoute allowedRoles={['admin']} />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          { path: '/dashboard', element: <DashboardHome /> },
          { path: '/dashboard/products', element: <Products /> },
          { path: '/dashboard/products/create', element: <CreateProduct /> },
          { path: '/dashboard/products/edit/:id', element: <EditProduct /> },
          { path: '/dashboard/products/details/:id', element: <ProductDetails /> },

          { path: '/dashboard/categories', element: <Categories /> },
          { path: '/dashboard/categories/create', element: <CreateCategory /> },
          { path: '/dashboard/categories/edit/:id', element: <EditCategory /> },
          { path: '/dashboard/categories/details/:id', element: <CategoryDetails /> },


          { path: '/dashboard/users', element: <Users /> },
          { path: '/dashboard/users/edit-status/:id', element: <UserStatusEdit /> },
          { path: '/dashboard/users/details/:id', element: <UserDetails /> },

          { path: '/dashboard/orders', element: <OrderIndex /> },
          { path: '/dashboard/orders/:id', element: <OrderShow /> },

          { path: '/dashboard/reviews', element: <ProductReviewIndex /> },
          { path: '/dashboard/reviews/:id', element: <ProductReviewShow /> },

          { path: '/dashboard/brands', element: <BrandIndex /> },
          { path: '/dashboard/brands/:id', element: <BrandDetails /> },
          { path: '/dashboard/chat', element: <AdminChat /> },
        ]
      }
    ]
  },

  {
    element: <ProtectedRoute allowedRoles={['user', 'admin']} />,
    children: [
      { path: '/profile', element: <Profile /> },
      { path: '/cart', element: <Cart /> },
      { path: '/order', element: <Order /> },
      { path: '/update-profile', element: <UpdateProfile /> },

    ]
  },
  { path: '/home', element: <Home /> },
  { path: '/products', element: <ProductsClient /> },
  { path: '/products/:id', element: <ClientProductDetails /> },
  { path: '*', element: <NotFound /> },
])

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <Toaster
        position="bottom-right"
        options={{
          fill: "#171717",
          roundness: 20,
          styles: {
            title: "text-white!",
            description: "text-white/75!",
            badge: "bg-white/10!",
            button: "bg-white/10! hover:bg-white/15!",
          },
        }}
      />
      <RouterProvider router={router} />
    </AuthProvider>
  </StrictMode>,
)
