FROM python:3.10-slim-buster

# print() sidha docker logs mein aaye, buffer mein na atke
ENV PYTHONUNBUFFERED=1



COPY ./app /usr/app/

WORKDIR /usr/app

RUN python3.10 -m pip install pip --upgrade


RUN python3.10 -m venv env

RUN . env/bin/activate

#COPY requirement.txt /usr/app/
RUN  pip install -r requirement.txt

EXPOSE 5000

CMD ["python","app.py"]
