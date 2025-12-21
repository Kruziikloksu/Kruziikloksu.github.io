---
layout: default
title: AWOO
---
# AWOO!!!

<ul class="posts-list">
{% for post in site.posts %}
<li><a href="{{ post.url }}">{{ post.title }} - {{ post.date | date: "%Y-%m-%d" }}</a></li>
{% endfor %}
</ul>
