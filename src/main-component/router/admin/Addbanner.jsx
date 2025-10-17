import React, { useState, useEffect } from "react";
import {
  Box,
  Button,
  IconButton,
  Typography,
  Grid,
  Card,
  CardMedia,
  CardActions,
  Divider,
  TextField
} from "@mui/material";
import { Delete, CloudUpload } from "@mui/icons-material";
import axios from "axios";

const AddBanner = () => {
  const API_URL = "https://collegeform.onrender.com" || "https://collegeform-production.up.railway.app" || "http://localhost:5000";

  const [desktopBanners, setDesktopBanners] = useState([]);
  const [mobileBanners, setMobileBanners] = useState([]);
  const [selectedDesktopFile, setSelectedDesktopFile] = useState(null);
  const [selectedMobileFile, setSelectedMobileFile] = useState(null);
  const [desktopLink, setDesktopLink] = useState("");
  const [mobileLink, setMobileLink] = useState("");
console.log(mobileBanners);

  useEffect(() => {
    fetchBanners();
    fetchMobileBanners();
  }, []);
  // Fetch desktop banners
  const fetchBanners = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/banners`);
      setDesktopBanners(response.data);
    } catch (error) {
      console.error("Error fetching desktop banners:", error);
    }
  };

  // Fetch mobile banners
// In your fetchMobileBanners function
const fetchMobileBanners = async () => {
  try {
    const response = await axios.get(`${API_URL}/api/mbanner`);
    console.log(response.data.data);
    
    // Ensure we always set an array, even if response.data is not one
    setMobileBanners(Array.isArray(response.data.data) ? response.data.data : []);
  } catch (error) {
    console.error("Error fetching mobile banners:", error);
    setMobileBanners([]); // Set to empty array on error
  }
};
  // Handle desktop file selection
  const handleDesktopFileChange = (event) => {
    setSelectedDesktopFile(event.target.files[0]);
  };

  // Handle mobile file selection
  const handleMobileFileChange = (event) => {
    setSelectedMobileFile(event.target.files[0]);
  };

  // Upload desktop banner
  const handleDesktopUpload = async () => {
    if (!selectedDesktopFile) return alert("Please select a file!");

    const formData = new FormData();
    formData.append("image", selectedDesktopFile);
    formData.append("link", desktopLink); // Add link to form data

    try {
      const response = await axios.post(`${API_URL}/api/banners`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setDesktopBanners([...desktopBanners, response.data]);
      setSelectedDesktopFile(null);
      setDesktopLink(""); // Reset link field
      alert("Desktop banner uploaded successfully!");
    } catch (error) {
      console.error("Error uploading desktop banner:", error);
      alert("Failed to upload desktop banner. Try again.");
    }
  };

  // Upload mobile banner
  const handleMobileUpload = async () => {
    if (!selectedMobileFile) return alert("Please select a file!");

    const formData = new FormData();
    formData.append("image", selectedMobileFile);
    formData.append("link", mobileLink); // Add link to form data

    try {
      const response = await axios.post(`${API_URL}/api/mbanner`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setMobileBanners([...mobileBanners, response.data]);
      setSelectedMobileFile(null);
      setMobileLink(""); // Reset link field
      alert("Mobile banner uploaded successfully!");
    } catch (error) {
      console.error("Error uploading mobile banner:", error);
      alert("Failed to upload mobile banner. Try again.");
    }
  };

  // Delete desktop banner
  const handleDesktopDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this desktop banner?")) return;

    try {
      await axios.delete(`${API_URL}/api/banners/${id}`);
      setDesktopBanners(desktopBanners.filter((banner) => banner._id !== id));
      alert("Desktop banner deleted successfully!");
    } catch (error) {
      console.error("Error deleting desktop banner:", error);
      alert("Failed to delete desktop banner.");
    }
  };

  // Delete mobile banner
  const handleMobileDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this mobile banner?")) return;

    try {
      await axios.delete(`${API_URL}/api/mbanner/${id}`);
      setMobileBanners(mobileBanners.filter((banner) => banner._id !== id));
      alert("Mobile banner deleted successfully!");
    } catch (error) {
      console.error("Error deleting mobile banner:", error);
      alert("Failed to delete mobile banner.");
    }
  };

  return (
    <Box sx={{ padding: "20px" }}>
      {/* Desktop Banners Section */}
      <Typography variant="h5" sx={{ marginBottom: "20px" }}>
        Desktop Banners
      </Typography>

      <Box display="flex" flexDirection="column" gap={2} marginBottom={4}>
        <Box display="flex" alignItems="center" gap={2}>
          <input 
            type="file" 
            onChange={handleDesktopFileChange} 
            accept="image/*" 
            id="desktop-banner-upload"
          />
          <Button
            variant="contained"
            startIcon={<CloudUpload />}
            onClick={handleDesktopUpload}
            disabled={!selectedDesktopFile}
          >
            Upload Desktop Banner
          </Button>
        </Box>
        <TextField
          fullWidth
          label="(URL)  optional "
          variant="outlined"
          value={desktopLink}
          onChange={(e) => setDesktopLink(e.target.value)}
          placeholder="https://example.com"
          size="small"
          sx={{ maxWidth: 500 }}
        />
      </Box>

      <Grid container spacing={2} sx={{ marginBottom: "40px" }}>
        {desktopBanners.map((banner) => (
          <Grid item xs={12} sm={6} md={4} key={banner._id}>
            <Card sx={{ position: "relative", boxShadow: 3 }}>
              <CardMedia
                component="img"
                height="250"
                style={{ objectFit: "contain" }}
                image={banner.image}
                alt="Desktop Banner"
              />
              <CardActions sx={{ position: "absolute", top: 5, right: 5 }}>
                <IconButton color="error" onClick={() => handleDesktopDelete(banner._id)}>
                  <Delete />
                </IconButton>
              </CardActions>
              {banner.link && (
                <Box sx={{ p: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    Link: <a href={banner.link} target="_blank" rel="noopener noreferrer">{banner.link}</a>
                  </Typography>
                </Box>
              )}
            </Card>
          </Grid>
        ))}
      </Grid>

      <Divider sx={{ my: 4 }} />

      {/* Mobile Banners Section */}
      <Typography variant="h5" sx={{ marginBottom: "20px" }}>
        Mobile Banners
      </Typography>

      <Box display="flex" flexDirection="column" gap={2} marginBottom={4}>
        <Box display="flex" alignItems="center" gap={2}>
          <input 
            type="file" 
            onChange={handleMobileFileChange} 
            accept="image/*" 
            id="mobile-banner-upload"
          />
          <Button
            variant="contained"
            startIcon={<CloudUpload />}
            onClick={handleMobileUpload}
            disabled={!selectedMobileFile}
            color="secondary"
          >
            Upload Mobile Banner
          </Button>
        </Box>
        <TextField
          fullWidth
          label="(URL) optional"
          variant="outlined"
          value={mobileLink}
          onChange={(e) => setMobileLink(e.target.value)}
          placeholder="https://example.com"
          size="small"
          sx={{ maxWidth: 500 }}
        />
      </Box>

      <Grid container spacing={2}>
        {mobileBanners.map((banner) => (
          <Grid item xs={12} sm={6} md={4} key={banner._id}>
            <Card sx={{ position: "relative", boxShadow: 3 }}>
              <CardMedia
                component="img"
                height="250"
                style={{ objectFit: "contain" }}
                image={banner.image}
                alt="Mobile Banner"
              />
              <CardActions sx={{ position: "absolute", top: 5, right: 5 }}>
                <IconButton color="error" onClick={() => handleMobileDelete(banner._id)}>
                  <Delete />
                </IconButton>
              </CardActions>
              {banner.link && (
                <Box sx={{ p: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    Link: <a href={banner.link} target="_blank" rel="noopener noreferrer">{banner.link}</a>
                  </Typography>
                </Box>
              )}
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default AddBanner;