import React, { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { updateMedicine } from '../../store/slices/medicineSlice';
import { showSnackbar } from '../../store/slices/notificationSlice';

const categories = [
  'Tablet',
  'Capsule',
  'Syrup',
  'Injection',
  'Cream',
  'Drops',
  'Drip',
  'Other',
];

const priceUnitByCategory = {
  Tablet: 'tablet',
  Capsule: 'capsule',
  Syrup: 'bottle',
  Injection: 'vial',
  Cream: 'tube',
  Drops: 'bottle',
  Drip: 'drip',
  Other: 'unit',
};

const EditMedicineDialog = ({ open, onClose, medicine }) => {
  const dispatch = useDispatch();

  const [formData, setFormData] = useState({
    name: '',
    category: '',
    manufacturer: '',
    supplier: '',
    batchNumber: '',
    expiryDate: null,
    purchasePrice: '',
    sellingPrice: '',
    minStockLevel: 10,
    description: '',
    sideEffects: '',
    dosage: '',
  });

  useEffect(() => {
    if (medicine) {
      setFormData({
        name: medicine.name || '',
        category: medicine.category || '',
        manufacturer: medicine.manufacturer || '',
        supplier: medicine.supplier || '',
        batchNumber: medicine.batchNumber || '',
        expiryDate: medicine.expiryDate ? new Date(medicine.expiryDate) : null,
        purchasePrice: medicine.purchasePrice || '',
        sellingPrice: medicine.sellingPrice || '',
        minStockLevel: medicine.minStockLevel || 10,
        description: medicine.description || '',
        sideEffects: medicine.sideEffects || '',
        dosage: medicine.dosage || '',
      });
    }
  }, [medicine]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = async () => {
    try {
      const submitData = {
        name: formData.name,
        category: formData.category,
        manufacturer: formData.manufacturer,
        supplier: formData.supplier,
        batchNumber: formData.batchNumber,
        expiryDate: formData.expiryDate,
        purchasePrice: formData.purchasePrice,
        sellingPrice: formData.sellingPrice,
        minStockLevel: formData.minStockLevel,
        description: formData.description,
        sideEffects: formData.sideEffects,
        dosage: formData.dosage,
      };

      await dispatch(updateMedicine({ id: medicine._id, data: submitData })).unwrap();
      dispatch(
        showSnackbar({
          message: 'Medicine updated successfully',
          variant: 'success',
        })
      );
      onClose();
    } catch (error) {
      dispatch(
        showSnackbar({
          message: error.message || 'Failed to update medicine',
          variant: 'error',
        })
      );
    }
  };

  const priceUnit = priceUnitByCategory[formData.category] || 'unit';

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: { overflow: 'hidden' },
      }}
    >
      <DialogTitle>Edit Medicine</DialogTitle>
      <DialogContent>
        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Medicine Name *"
              value={formData.name}
              onChange={(e) => handleChange('name', e.target.value)}
              fullWidth
              size="small"
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <FormControl fullWidth size="small">
              <InputLabel>Category *</InputLabel>
              <Select
                value={formData.category}
                onChange={(e) => handleChange('category', e.target.value)}
                label="Category *"
              >
                {categories.map((category) => (
                  <MenuItem key={category} value={category}>
                    {category}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              label="Manufacturer *"
              value={formData.manufacturer}
              onChange={(e) => handleChange('manufacturer', e.target.value)}
              fullWidth
              size="small"
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              label="Supplier *"
              value={formData.supplier}
              onChange={(e) => handleChange('supplier', e.target.value)}
              fullWidth
              size="small"
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              label="Batch Number *"
              value={formData.batchNumber}
              onChange={(e) => handleChange('batchNumber', e.target.value)}
              fullWidth
              size="small"
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <DatePicker
                label="Expiry Date *"
                value={formData.expiryDate}
                onChange={(date) => handleChange('expiryDate', date)}
                slotProps={{
                  textField: {
                    fullWidth: true,
                    size: 'small',
                    error: !formData.expiryDate,
                    helperText: !formData.expiryDate ? 'Required' : '',
                  },
                }}
                disablePast
              />
            </LocalizationProvider>
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              label={`Purchase Price (PKR per ${priceUnit})`}
              type="number"
              value={formData.purchasePrice}
              onChange={(e) => handleChange('purchasePrice', e.target.value)}
              fullWidth
              size="small"
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              label={`Selling Price (PKR per ${priceUnit})`}
              type="number"
              value={formData.sellingPrice}
              onChange={(e) => handleChange('sellingPrice', e.target.value)}
              fullWidth
              size="small"
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              label={`Minimum Stock Level (${priceUnit}s)`}
              type="number"
              value={formData.minStockLevel}
              onChange={(e) => handleChange('minStockLevel', e.target.value)}
              fullWidth
              size="small"
            />
          </Grid>

          <Grid item xs={12}>
            <TextField
              label="Description"
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              fullWidth
              multiline
              rows={2}
              size="small"
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              label="Side Effects"
              value={formData.sideEffects}
              onChange={(e) => handleChange('sideEffects', e.target.value)}
              fullWidth
              multiline
              rows={2}
              size="small"
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              label="Dosage"
              value={formData.dosage}
              onChange={(e) => handleChange('dosage', e.target.value)}
              fullWidth
              multiline
              rows={2}
              size="small"
            />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button onClick={handleSubmit} variant="contained">
          Update Medicine
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default EditMedicineDialog;