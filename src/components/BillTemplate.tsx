import React from 'react';
import {
  Box,
  Typography,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Grid,
} from '@mui/material';

interface BillItem {
  name: string;
  quantity: number;
  price: number;
  total: number;
}

interface BillTemplateProps {
  orderNumber: string;
  orderDate: string;
  customerName?: string;
  items: BillItem[];
  subtotal: number;
  taxRate: number;
  taxAmount: number;
  total: number;
  paymentMethod: string;
  billingSettings: {
    storeName: string;
    address: string;
    phone: string;
    email: string;
    gstNumber: string;
  };
}

const BillTemplate: React.FC<BillTemplateProps> = ({
  orderNumber,
  orderDate,
  customerName,
  items,
  subtotal,
  taxRate,
  taxAmount,
  total,
  paymentMethod,
  billingSettings,
}) => {
  return (
    <Paper
      sx={{
        p: 4,
        maxWidth: 800,
        mx: 'auto',
        bgcolor: '#fff',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
      }}
    >
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography
          variant="h4"
          sx={{
            fontWeight: 700,
            color: '#2563EB',
            textAlign: 'center',
            mb: 1,
          }}
        >
          {billingSettings.storeName || 'The Kodai Heaven'}
        </Typography>
        <Typography
          variant="body2"
          sx={{ textAlign: 'center', color: '#6B7280', mb: 2 }}
        >
          {billingSettings.address}
        </Typography>
        <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, flexWrap: 'wrap' }}>
          <Typography variant="body2" sx={{ color: '#6B7280' }}>
            📞 {billingSettings.phone}
          </Typography>
        </Box>
      </Box>

      <Divider sx={{ mb: 3 }} />

      {/* Order Info */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={6}>
          <Typography variant="body2" sx={{ color: '#6B7280', mb: 0.5 }}>
            Order Number
          </Typography>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            #{orderNumber}
          </Typography>
        </Grid>
        <Grid item xs={6} sx={{ textAlign: 'right' }}>
          <Typography variant="body2" sx={{ color: '#6B7280', mb: 0.5 }}>
            Date & Time
          </Typography>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            {orderDate}
          </Typography>
        </Grid>
        {customerName && (
          <Grid item xs={6}>
            <Typography variant="body2" sx={{ color: '#6B7280', mb: 0.5 }}>
              Customer
            </Typography>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              {customerName}
            </Typography>
          </Grid>
        )}
        <Grid item xs={6} sx={{ textAlign: 'right' }}>
          <Typography variant="body2" sx={{ color: '#6B7280', mb: 0.5 }}>
            Payment Method
          </Typography>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            {paymentMethod}
          </Typography>
        </Grid>
      </Grid>

      <Divider sx={{ mb: 3 }} />

      {/* Items Table */}
      <TableContainer sx={{ mb: 3 }}>
        <Table>
          <TableHead>
            <TableRow sx={{ bgcolor: '#F3F4F6' }}>
              <TableCell sx={{ fontWeight: 600 }}>Item</TableCell>
              <TableCell sx={{ fontWeight: 600, textAlign: 'center' }}>Qty</TableCell>
              <TableCell sx={{ fontWeight: 600, textAlign: 'right' }}>Price</TableCell>
              <TableCell sx={{ fontWeight: 600, textAlign: 'right' }}>Total</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {items.map((item, index) => (
              <TableRow key={index}>
                <TableCell>{item.name}</TableCell>
                <TableCell sx={{ textAlign: 'center' }}>{item.quantity}</TableCell>
                <TableCell sx={{ textAlign: 'right' }}>
                  ₹{item.price.toFixed(2)}
                </TableCell>
                <TableCell sx={{ textAlign: 'right' }}>
                  ₹{item.total.toFixed(2)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Summary */}
      <Box sx={{ maxWidth: 300, ml: 'auto' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
          <Typography variant="body1" sx={{ color: '#6B7280' }}>
            Subtotal
          </Typography>
          <Typography variant="body1" sx={{ fontWeight: 600 }}>
            ₹{subtotal.toFixed(2)}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
          <Typography variant="body1" sx={{ color: '#6B7280' }}>
            Tax ({taxRate}%)
          </Typography>
          <Typography variant="body1" sx={{ fontWeight: 600 }}>
            ₹{taxAmount.toFixed(2)}
          </Typography>
        </Box>
        <Divider sx={{ my: 1 }} />
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            Grand Total
          </Typography>
          <Typography
            variant="h6"
            sx={{
              fontWeight: 700,
              color: '#2563EB',
              fontSize: '1.5rem',
            }}
          >
            ₹{total.toFixed(2)}
          </Typography>
        </Box>
      </Box>

      <Divider sx={{ my: 3 }} />

      {/* Footer */}
      <Box sx={{ textAlign: 'center' }}>
        <Typography variant="body2" sx={{ color: '#6B7280', mb: 1 }}>
          Thank you for your order!
        </Typography>
        {billingSettings.gstNumber && (
          <Typography variant="body2" sx={{ color: '#6B7280' }}>
            GSTIN: {billingSettings.gstNumber}
          </Typography>
        )}
      </Box>
    </Paper>
  );
};

export default BillTemplate;
