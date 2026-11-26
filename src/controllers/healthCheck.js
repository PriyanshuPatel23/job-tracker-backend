const healthCheck = (req, res) => {
  try {
    return res.status(200).json({
      data: null,
      message: "The Server is up working as expected",
      success: true,
      err: {},
    });
  } catch (error) {
    return res.status(500).json({
      data: null,
      message: "Internal Server Error",
      success: false,
      err: error,
    });
  }
};

module.exports = {
    healthCheck
}
