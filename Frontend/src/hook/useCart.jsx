import { useState } from 'react';
import Api from '../api/Api';
import { useAuth } from '../context/AuthContext';
import { sileo } from 'sileo';

export const useCart = () => {
    const { user, isAuthenticated } = useAuth();
    const [addingItemId, setAddingItemId] = useState(null);

    const addToCart = async (product, variantId = null, quantity = 1) => {
        if (!isAuthenticated) {
            sileo.warning({
                title: "Yêu cầu đăng nhập",
                description: "Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng!"
            });
            return false;
        }

        const stock = variantId
            ? product.variants?.find(v => v.id === variantId)?.stock_quantity
            : product.stock_quantity;

        if (quantity > stock) {
            sileo.warning({
                title: "Hết hàng",
                description: `Xin lỗi, bạn chỉ có thể thêm tối đa ${stock} sản phẩm.`
            });
            return false;
        }

        setAddingItemId(product.id);
        try {
            const response = await Api.post('/client/cart', {
                product_id: product.id,
                variant_id: variantId,
                quantity: quantity
            });

            if (response.status === 201 || response.status === 200) {
                sileo.success({
                    title: "Thành công",
                    description: "Đã thêm sản phẩm vào giỏ hàng!"
                });
                return true;
            }
        } catch (err) {
            console.error('Error adding to cart:', err);
            const msg = err.response?.data?.message || 'Có lỗi xảy ra khi thêm vào giỏ hàng';
            sileo.error({
                title: "Lỗi",
                description: msg
            });
            return false;
        } finally {
            setAddingItemId(null);
        }
    };

    return { addToCart, addingItemId };
};
