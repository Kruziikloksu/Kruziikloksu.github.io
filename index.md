---
layout: default
title: AWOO
---
# AWOO!!!

<!-- DEBUG: show posts known to Jekyll -->
<p>Posts count: {{ site.posts | size }}</p>
<ul>
{% for post in site.posts %}
<li>{{ post.title }} — <a href="{{ post.url }}">{{ post.url }}</a> — {{ post.date | date: "%Y-%m-%d" }}</li>
{% endfor %}
</ul>
