# Use a light version of Python
FROM python:3.9-slim

# Set the working directory inside the container
WORKDIR /app

# Install the necessary libraries
RUN pip install flask prometheus_client

# Copy our app.py into the container
COPY app.py .

# Expose the port our app runs on
EXPOSE 5000

# Command to run the app
CMD ["python", "app.py"]